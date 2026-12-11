package admin

import (
	"context"
	"encoding/json"
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"

	"github.com/Wei-Shaw/sub2api/internal/config"
	"github.com/Wei-Shaw/sub2api/internal/repository"
	"github.com/Wei-Shaw/sub2api/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/require"
)

type probeLanguageRepo struct {
	service.ProxyRepository
	proxy *service.Proxy
}

func (r probeLanguageRepo) GetByID(_ context.Context, _ int64) (*service.Proxy, error) {
	return r.proxy, nil
}

func TestProxyProbeRequestLanguage(t *testing.T) {
	// The fixture never forwards: quality CONNECTs are refused locally and the
	// GeoIP response changes only with the query sent by the real prober.
	const customTarget = "http://geo.example.invalid/custom?lang=zh-CN&fields=status,query,city,countryCode"
	cities := map[string]string{"ru": "Берлин", "en": "Berlin", "zh-CN": "柏林"}
	builtInProber := repository.NewProxyExitInfoProber(&config.Config{})
	for _, tc := range []struct {
		name, path, header, query, city string
		custom                          bool
	}{
		{"ru latency", "test", "ru", "lang=ru", "Берлин", false},
		{"ru regional quality", "quality-check", "RU-ru,en;q=0.8", "lang=ru", "Берлин", false},
		{"en latency", "test", "en-GB", "lang=en", "Berlin", false},
		{"zh quality", "quality-check", "zh-Hant", "lang=zh-CN", "柏林", false},
		{"weighted quality", "quality-check", "ru;q=0.2, en;q=0.9", "lang=en", "Berlin", false},
		{"unsupported preferred", "test", "de-DE, zh;q=0.5", "lang=zh-CN", "柏林", false},
		{"zero quality weight", "test", "zh;q=0, en;q=0.4", "lang=en", "Berlin", false},
		{"missing header", "test", "", "lang=ru", "Берлин", false},
		{"unknown language", "test", "ruu, *", "lang=ru", "Берлин", false},
		{"malformed header", "test", "en&extra=1", "lang=ru", "Берлин", false},
		{"operator URL", "test", "ru", "lang=zh-CN&fields=status,query,city,countryCode", "柏林", true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			queries := make(chan string, 16)
			proxy := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if r.Method != http.MethodGet || (r.URL.Path != "/json/" && r.URL.Path != "/custom") {
					w.WriteHeader(http.StatusBadGateway)
					return
				}
				if tc.custom && r.RequestURI != customTarget {
					w.WriteHeader(http.StatusBadRequest)
					return
				}
				select {
				case queries <- r.URL.RawQuery:
				default:
					t.Error("too many GeoIP requests")
				}
				_ = json.NewEncoder(w).Encode(map[string]string{
					"status": "success", "query": "192.0.2.42", "countryCode": "DE",
					"city": cities[r.URL.Query().Get("lang")],
				})
			}))
			defer proxy.Close()
			host, portString, err := net.SplitHostPort(proxy.Listener.Addr().String())
			require.NoError(t, err)
			port, err := strconv.Atoi(portString)
			require.NoError(t, err)

			cfg := &config.Config{}
			prober := builtInProber
			if tc.custom {
				cfg.Security.ProxyProbe.URLs = []config.ProbeURLConfig{{URL: customTarget, Parser: "ip-api"}}
				prober = repository.NewProxyExitInfoProber(cfg)
			}
			repo := probeLanguageRepo{proxy: &service.Proxy{ID: 1, Protocol: "http", Host: host, Port: port}}
			admin := service.NewAdminService(cfg, nil, nil, nil, repo, nil, nil, nil, nil, nil,
				prober, nil, nil, nil, nil, nil, nil, nil, nil, nil, nil, nil, nil,
				nil, // billingService: the proxy probe does not perform billing.
				nil, // userPlatformQuotaRepo
			)
			handler := NewProxyHandler(admin)
			router := gin.New()
			router.POST("/proxies/:id/test", handler.Test)
			router.POST("/proxies/:id/quality-check", handler.CheckQuality)
			req := httptest.NewRequest(http.MethodPost, "/proxies/1/"+tc.path, nil)
			if tc.header != "" {
				req.Header.Set("Accept-Language", tc.header)
			}
			resp := httptest.NewRecorder()
			router.ServeHTTP(resp, req)
			require.Equal(t, http.StatusOK, resp.Code)
			require.Len(t, queries, 1, "one GeoIP request")
			require.Equal(t, tc.query, <-queries)
			var body struct {
				Data struct {
					City string `json:"city"`
				} `json:"data"`
			}
			require.NoError(t, json.Unmarshal(resp.Body.Bytes(), &body))
			require.Equal(t, tc.city, body.Data.City)
		})
	}
}
