# Single-binary HDFC reviews host for Kubernetes.
FROM golang:1.22-alpine AS build
WORKDIR /src
RUN apk add --no-cache ca-certificates
COPY go.mod ./
COPY cmd ./cmd
COPY internal ./internal
COPY web ./web
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/hdfc-reviews ./cmd/hdfc-reviews

FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=build /out/hdfc-reviews /app/hdfc-reviews
# Optional seed JSON can be copied into the image or mounted separately.
ENV ADDR=:8080 \
    DATA_DIR=/data \
    SEED_DIR=/seed \
    ALLOW_PUBLIC_READ=true \
    REFRESH_EVERY=24h \
    LOOKBACK_DAYS=200
EXPOSE 8080
VOLUME ["/data"]
USER nonroot:nonroot
ENTRYPOINT ["/app/hdfc-reviews"]
