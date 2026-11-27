"use client";

/**
 * Checks whether the current browser has sufficient hardware (WebGPU, RAM, CPU)
 * and network speed to comfortably download and run a small Local LM.
 */
export async function detectClientCapability() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { canRunLocal: false, reason: "ssr" };
  }

  // Allow testing low-spec behavior via ?sim=low
  const params = new URLSearchParams(window.location.search);
  if (params.get("sim") === "low") {
    return { canRunLocal: false, reason: "simulated-low-spec" };
  }

  // 1. Network check (prefer Cloud on slow connections or Data Saver)
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;

  if (conn) {
    if (conn.saveData) {
      return { canRunLocal: false, reason: "data-saver" };
    }
    if (
      conn.effectiveType &&
      ["slow-2g", "2g", "3g"].includes(conn.effectiveType)
    ) {
      return { canRunLocal: false, reason: "slow-network" };
    }
    if (typeof conn.downlink === "number" && conn.downlink > 0 && conn.downlink < 2) {
      return { canRunLocal: false, reason: "low-bandwidth" };
    }
  }

  // 2. Hardware check (RAM & CPU cores)
  if (
    typeof navigator.deviceMemory === "number" &&
    navigator.deviceMemory < 4
  ) {
    return { canRunLocal: false, reason: "low-ram" };
  }

  if (
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency < 4
  ) {
    return { canRunLocal: false, reason: "low-cpu" };
  }

  // 3. WebGPU check
  if (!("gpu" in navigator) || !navigator.gpu) {
    return { canRunLocal: false, reason: "no-webgpu" };
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return { canRunLocal: false, reason: "no-gpu-adapter" };
    }
  } catch {
    return { canRunLocal: false, reason: "webgpu-error" };
  }

  return { canRunLocal: true, reason: "capable" };
}
