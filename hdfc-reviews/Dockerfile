# Jenkins (or CI) builds the binary first, then this image:
#   cd hdfc-reviews && CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
# UI is embedded in the Go binary (//go:embed). Data is in-memory; fetched on each start.
#
# IMPORTANT: COPY must run as root. USER moban comes AFTER COPY.
# Putting USER before COPY --chown/--chmod causes Jenkins/buildah:
#   chmod /: operation not permitted

FROM enterprisequay.hbctxdom.com/efblr_infra/alpine:latest-base
LABEL maintainer="mobilebanking" releaseversion="1.0" applicationame="hdfc-reviews" is-production="false"
EXPOSE 8080
ENV ADDR=:8080 \
    BASE_PATH=/digital-banking-telemetry \
    ALLOW_PUBLIC_READ=true \
    REFRESH_EVERY=24h \
    LOOKBACK_DAYS=200
COPY --chown=moban:moban bin/service /home/moban/service
USER moban
CMD ["/sbin/tini", "--", "/home/moban/service"]
