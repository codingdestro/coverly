import type { RequestHandler } from "express";

export function requestLogger(): RequestHandler {
  return (req, _res, next) => {
    const start = performance.now();
    const { method, url } = req;

    _res.on("finish", () => {
      const duration = (performance.now() - start).toFixed(2);
      console.log(`${method} ${url} ${_res.statusCode} - ${duration}ms`);
    });
    next();
  };
}
