// Registers Testing Library's DOM matchers and cleans up rendered trees after each test.
// Author: ChamathDilshanC | Created: 2026-12-10 | Last Modified: 2026-12-10
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());
