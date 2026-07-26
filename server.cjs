var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_axios = __toESM(require("axios"), 1);
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.use(import_express.default.urlencoded({ extended: true }));
  app.post("/api/auth/token", async (req, res) => {
    try {
      const { grant_type, client_id, client_secret, refresh_token } = req.body;
      const params = new URLSearchParams();
      if (grant_type) params.append("grant_type", grant_type);
      if (refresh_token) params.append("refresh_token", refresh_token);
      const encodedCredentials = Buffer.from(`${client_id}:${client_secret}`).toString("base64");
      const response = await import_axios.default.post(
        "https://thingparkenterprise.eu.actility.com/users-auth/protocol/openid-connect/token",
        params.toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${encodedCredentials}`
          }
        }
      );
      res.json(response.data);
    } catch (error) {
      console.error("Auth proxy error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: "Internal Server Error" });
    }
  });
  app.get("/api/partners/mine/bss/:bsUid/wans/ints/:intUid/histories", async (req, res) => {
    try {
      const { bsUid, intUid } = req.params;
      const { begin, duration, step, timezone } = req.query;
      const params = {};
      if (begin) params.begin = begin;
      if (duration) params.duration = duration;
      if (step) params.step = step;
      if (timezone) params.timezone = timezone;
      const authHeader = req.headers["authorization"] || "";
      const response = await import_axios.default.get(
        `https://thingparkenterprise.eu.actility.com/thingpark/wireless/rest/partners/mine/bss/${encodeURIComponent(bsUid)}/wans/ints/${intUid}/histories`,
        {
          headers: {
            Authorization: authHeader,
            Accept: "application/json"
          },
          params
        }
      );
      res.json(response.data);
    } catch (error) {
      console.error("WAN history proxy error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: "Internal Server Error" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
