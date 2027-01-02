import { DCLogic } from "../runtime";
import { unavailable } from "./client";

export class ReadLogic extends DCLogic {
  private request = 0;
  private initial?: Record<string, unknown>;

  async loadScreen(read: () => Promise<Record<string, unknown>>) {
    this.initial ??= this.state;
    const request = ++this.request;
    try {
      const data = await read();
      if (request === this.request) this.setState({ ...data, apiLoading: false });
    } catch (error) {
      if (request !== this.request || this.useFallback(error)) return;
      this.setState({ apiLoading: false, apiError: error instanceof Error ? error.message : "조회에 실패했습니다." });
    }
  }

  // A pending mutation can finish after a later read has switched the screen.
  setApiState(patch: Record<string, unknown>) {
    if (!this.state.fallback) this.setState(patch);
  }

  useFallback(error: unknown) {
    if (!this.initial || !unavailable(error)) return false;
    ++this.request;
    this.state = this.initial;
    this.setState({ fallback: true, apiLoading: false });
    return true;
  }
}
