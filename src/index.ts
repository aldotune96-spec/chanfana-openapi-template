import { ApiException, fromHono } from "chanfana";
import { Hono } from "hono";
import { tasksRouter } from "./endpoints/tasks/router";
import { ContentfulStatusCode } from "hono/utils/http-status";
import { DummyEndpoint } from "./endpoints/dummyEndpoint";

// Start a Hono app
const app = new Hono<{ Bindings: Env }>();

app.onError((err, c) => {
	if (err instanceof ApiException) {
		// If it's a Chanfana ApiException, let Chanfana handle the response
		return c.json(
			{ success: false, errors: err.buildResponse() },
			err.status as ContentfulStatusCode,
		);
	}

	console.error("Global error handler caught:", err); // Log the error if it's not known

	// For other errors, return a generic 500 response
	return c.json(
		{
			success: false,
			errors: [{ code: 7000, message: "Internal Server Error" }],
		},
		500,
	);
});

// Halaman dokumentasi kustom (dipasang di "/")
const docsPage = `<!doctype html>
<html lang="id">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>API PT ABINAYA MEDIA PUSTAKA</title>
	<link rel="icon" type="image/webp" href="https://abinayamusic.biz.id/l2.webp" />
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css" />
	<style>
		html, body { margin: 0; background: #fff; color: #000; }
		.site-header {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 10px;
			padding: 28px 16px 8px;
			text-align: center;
		}
		.site-header img { height: 64px; width: auto; object-fit: contain; }
		.site-header h1 {
			margin: 0;
			font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
			font-size: 22px;
			font-weight: 700;
			color: #000;
		}
		.site-footer {
			padding: 28px 16px 36px;
			text-align: center;
			font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
			font-size: 13px;
			font-weight: 700;
			color: #000;
		}
		.swagger-ui .info .title, .swagger-ui .info p, .swagger-ui .info a { color: #000; }
	</style>
</head>
<body>
	<header class="site-header">
		<img src="https://abinayamusic.biz.id/l1.webp" alt="PT ABINAYA MEDIA PUSTAKA" />
		<h1>API PT. ABINAYA MEDIA PUSTAKA</h1>
	</header>
	<div id="swagger-ui"></div>
	<footer class="site-footer">
		&copy; <span id="year"></span> PT ALDOKU MULTI SINERGI
	</footer>
	<script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
	<script>
		document.getElementById("year").textContent = new Date().getFullYear();
		window.ui = SwaggerUIBundle({
			url: "/openapi.json",
			dom_id: "#swagger-ui",
		});
	</script>
</body>
</html>`;

// Setup OpenAPI registry
const openapi = fromHono(app, {
	docs_url: null, // halaman docs bawaan dimatikan, diganti halaman kustom di bawah
	openapi_url: "/openapi.json",
	schema: {
		info: {
			title: "API PT. ABINAYA MEDIA PUSTAKA",
			version: "2.0.0",
			description: "Dokumentasi API PT. ABINAYA MEDIA PUSTAKA",
		},
	},
});

// Halaman dokumentasi di "/"
app.get("/", (c) => c.html(docsPage));

// Register Tasks Sub router
openapi.route("/tasks", tasksRouter);

// Register other endpoints
openapi.post("/dummy/:slug", DummyEndpoint);

// Export the Hono app
export default app;
