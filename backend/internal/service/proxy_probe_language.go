package service

import (
	"context"

	"golang.org/x/text/language"
)

type proxyProbeLanguageKey struct{}

const defaultProxyProbeLanguage = "ru"

// WithProxyProbeLanguage selects the best supported UI language for this probe.
// Only allowlisted language codes, not the header itself, reach the prober.
func WithProxyProbeLanguage(ctx context.Context, acceptLanguage string) context.Context {
	tags, weights, err := language.ParseAcceptLanguage(acceptLanguage)
	if err == nil {
		for i, tag := range tags {
			if !(weights[i] > 0 && weights[i] <= 1) {
				continue
			}
			base, _, _ := tag.Raw()
			switch code := base.String(); code {
			case "ru", "en", "zh":
				return context.WithValue(ctx, proxyProbeLanguageKey{}, code)
			}
		}
	}
	return context.WithValue(ctx, proxyProbeLanguageKey{}, defaultProxyProbeLanguage)
}

// ProxyProbeLanguage returns the selected UI language or the fork's default
// for background probes and requests without a supported language.
func ProxyProbeLanguage(ctx context.Context) string {
	if code, ok := ctx.Value(proxyProbeLanguageKey{}).(string); ok {
		return code
	}
	return defaultProxyProbeLanguage
}
