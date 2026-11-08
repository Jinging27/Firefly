// Vite 会给 Astro 开发入口的模块 URL 补上 .js，完整重载时需交回原解析器。
export function astroServerHmr() {
	return {
		name: "firefly:astro-server-hmr",
		apply: "serve",
		async resolveId(id, importer, options) {
			if (id !== "astro:server-app.js") return;
			return this.resolve("astro:server-app", importer, {
				...options,
				skipSelf: true,
			});
		},
	};
}
