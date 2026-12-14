package web

import "embed"

//go:embed dashboard.html
var DashboardHTML string

//go:embed static/*
var StaticFS embed.FS
