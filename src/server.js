const cors = require("cors");
const responseTime = require("response-time");
const express = require("express");

const dotenv = require("dotenv").config();
const app = express();

const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
};

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.use(
  responseTime((req, res, time) => {
    res.setHeader("X-Response-Time", `${time.toFixed(2)}ms`);
  }),
);

app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const dataEnd = res.end;
  res.end = function (...args) {
    const end = process.hrtime.bigint();
    const responseTime = Number(end - start) / 1_000_000;
    res.setHeader("X-Response-Time", `${responseTime.toFixed(2)}ms`);
    return dataEnd.apply(this, args);
  };
  next();
});

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to my Express server!",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

app.get("/about", (req, res) => {
  res.json({
    name: "My Express API",
    description: "Learning Express.js",
    nodeVersion: process.version,
    expressVersion: require("express/package.json").version,
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date(),
    memory: process.memoryUsage(),
  });
});

app.post("/echo", (req, res) => {
  console.log("Получен JSON:", req.body);
  res.json(req.body);
});

app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: "The requested resource was not found",
    path: req.path,
  });
});

app.listen(config.port, () => {
  console.log(
    `🚀 Server running on port ${config.port} in ${config.nodeEnv} mode`,
  );
});
