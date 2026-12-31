# Jalankan `make` untuk melihat semua perintah.
# Nama image bisa diganti, misalnya: make push TAG=v1

IMAGE    ?= zoadev/game-board
TAG      ?= latest
PLATFORM ?= linux/amd64

.DEFAULT_GOAL := help
.PHONY: help install dev test typecheck lint check push push-web push-all up down logs

help: ## Tampilkan daftar perintah
	@awk -F ':.*## ' '/^[a-z-]+:.*## / { printf "  make %-10s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

install: ## Pasang dependensi
	bun install

dev: ## Jalankan web dan server game di laptop
	bun run dev

test: ## Jalankan tes otomatis
	bun run test

typecheck: ## Periksa tipe semua paket
	bun run typecheck

lint: ## Lint aplikasi web
	bun run lint

check: test typecheck lint ## Jalankan test, typecheck, dan lint

# Without --target, Docker builds the last stage of the Dockerfile: the game server.
push: ## Build dan push image server game ke Docker Hub
	docker build --platform $(PLATFORM) -t $(IMAGE):$(TAG) --push .

push-web: ## Build dan push image web (tag web-latest)
	docker build --platform $(PLATFORM) --target web -t $(IMAGE):web-$(TAG) --push .

push-all: push push-web ## Build dan push kedua image

up: ## Build dan jalankan semua layanan di VPS (mengakhiri permainan yang berjalan)
	docker compose up -d --build

down: ## Hentikan semua layanan di VPS (mengakhiri permainan yang berjalan)
	docker compose down

logs: ## Ikuti log semua layanan
	docker compose logs -f
