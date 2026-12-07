# Jenkins (or CI) builds the binary first, then this image:
#   cd hdfc-reviews && CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
# UI is already embedded in the Go binary (//go:embed) — no Node/UI stage needed.
#
# Minimal adaptation of the MobileBanking enterprise Dockerfile pattern.

FROM enterprisequay.hbctxdom.com/efblr_infra/alpine:latest-base
LABEL maintainer="mobilebanking" releaseversion="1.0" applicationame="hdfc-reviews" is-production="false"
USER moban
EXPOSE 8080
ENV ADDR=:8080 \
    BASE_PATH=/digital-banking-telemetry/rating \
    DATA_DIR=/data \
    SEED_DIR=/seed \
    ALLOW_PUBLIC_READ=true \
    REFRESH_EVERY=24h \
    LOOKBACK_DAYS=200
COPY --chown=moban:moban --chmod=0755 bin/service /home/moban/service
CMD ["/sbin/tini", "--", "/home/moban/service"]
