import "server-only";
import appPackage from "../../package.json";
import nextPackage from "next/package.json";
import reactPackage from "react/package.json";

export const SYSTEM_INFO = {
  name: appPackage.name,
  version: appPackage.version,
  nextVersion: nextPackage.version,
  reactVersion: reactPackage.version,
  nodeVersion: process.version,
  environment: process.env.NODE_ENV ?? "unknown",
} as const;
