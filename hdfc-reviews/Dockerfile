# Jenkins (or CI) builds the binary first, then this image:
#   cd hdfc-reviews
#   ./scripts/sync-seed.sh          # optional: refresh embedded JSON from low-star*.json
#   CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
# UI + review seed JSON are embedded in the binary (no internet needed at runtime).
#
# IMPORTANT: COPY must run as root. USER moban comes AFTER COPY.

FROM enterprisequay.hbctxdom.com/efblr_infra/alpine:latest-base
LABEL maintainer="mobilebanking" releaseversion="1.0" applicationame="hdfc-reviews" is-production="false"
EXPOSE 8080
ENV ADDR=:8080 \
    BASE_PATH=/digital-banking-telemetry \
    ALLOW_PUBLIC_READ=true \
    FETCH_ON_START=false \
    LOOKBACK_DAYS=200
COPY --chown=moban:moban bin/service /home/moban/service
USER moban
CMD ["/sbin/tini", "--", "/home/moban/service"]
