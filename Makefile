.PHONY: up, down, build, build-prod, deploy, serve-build, sentry, prune, patch, release-patch, update-screenshots, test-screenshots, update-e2e-screenshots, test-e2e-screenshots

VERSION := $(shell python3 -c "import json; print(json.load(open('package.json'))['version'])")
PLAYWRIGHT_VERSION := $(shell python3 -c "import json; print(json.load(open('node_modules/@playwright/test/package.json'))['version'])" 2>/dev/null)
PLAYWRIGHT_IMAGE := mcr.microsoft.com/playwright:v$(PLAYWRIGHT_VERSION)-noble

up: down
	# rm -r node_modules/ || true
	# rm -r .eslintcache || true
	docker compose -f docker-compose.dev.yaml build
	docker compose -f docker-compose.dev.yaml up -d client
	docker compose -f docker-compose.dev.yaml logs -f client

serve: down
	docker compose build client
	docker compose up

down:
	docker compose -f docker-compose.yaml -f docker-compose.dev.yaml down

prune:
	docker volume rm $(shell docker volume ls -qf dangling=true)
	docker buildx prune -f
	docker system prune -a

patch:
	npm version patch

rm-docs:
	rm -r docs/ || true

docs: rm-docs
	docker-compose exec client npm run docs
	python3 -m http.server -d docs/

test:
	docker compose run -e CI=true client npm run test-ci

test-watch:
	npm run test

cov:
	npm run test:coverage

storybook:
	npm run storybook

build-storybook:
	docker compose run client npm run build-storybook

lint:
	docker compose exec client npm run lint

types:
	docker compose exec client npm run types

# Screenshot baselines are OS specific, so they are generated and checked in the Playwright Docker image
# that CI also uses. The anonymous /work/node_modules volume keeps the Linux install off the host.
#
# There are two sets:
# - Storybook component screenshots (vitest), in <dir>/__screenshots__/<story file>/
#   `make update-screenshots` / `make test-screenshots`
# - Playwright page screenshots (tests/screenshots), in tests/screenshots/__screenshots__/<spec file>/, for
#   several browsers and viewports. These run against the production build served by docker compose on port 3000,
#   which the e2e targets build and start.
#   `make update-e2e-screenshots` / `make test-e2e-screenshots`
#
# In a pull request, a failing screenshot test gets a comment with the expected/actual/diff images
# (.github/workflows/screenshot-report.yml). A maintainer can comment `/accept-screenshots` to have CI
# regenerate and commit the baselines (.github/workflows/accept-screenshots.yml), then re-run the checks.
update-screenshots:
	docker run --rm -v $(PWD):/work -v /work/node_modules -w /work \
		$(PLAYWRIGHT_IMAGE) \
		sh -c "npm ci && npx vitest run --project=storybook --update"

test-screenshots:
	docker run --rm -v $(PWD):/work -v /work/node_modules -w /work \
		$(PLAYWRIGHT_IMAGE) \
		sh -c "npm ci && npx vitest run --project=storybook"

update-e2e-screenshots:
	docker compose up -d --build client
	until curl -sf -o /dev/null http://localhost:3000; do sleep 2; done
	docker run --rm --ipc=host --add-host=host.docker.internal:host-gateway \
		-e PLAYWRIGHT_BASE_URL=http://host.docker.internal:3000 \
		-v $(PWD):/work -v /work/node_modules -w /work \
		$(PLAYWRIGHT_IMAGE) \
		sh -c "npm ci && npx playwright test tests/screenshots --update-snapshots=changed"

test-e2e-screenshots:
	docker compose up -d --build client
	until curl -sf -o /dev/null http://localhost:3000; do sleep 2; done
	docker run --rm --ipc=host --add-host=host.docker.internal:host-gateway \
		-e PLAYWRIGHT_BASE_URL=http://host.docker.internal:3000 \
		-v $(PWD):/work -v /work/node_modules -w /work \
		$(PLAYWRIGHT_IMAGE) \
		sh -c "npm ci && npx playwright test tests/screenshots"
