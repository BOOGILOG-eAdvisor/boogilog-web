import { useEffect, useReducer, useState } from "react";

/** 시안 화면 로직의 공통 부모. state / setState는 React 클래스 컴포넌트처럼 쓰면 돼요. */
export class DCLogic {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: any = {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props: any;
  _update?: () => void;
  attach(update?: () => void) {
    this._update = update;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(props: any) {
    this.props = props;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setState(patch: any) {
    const next = typeof patch === "function" ? patch(this.state) : patch;
    this.state = { ...this.state, ...next };
    this._update?.();
  }
}

type LogicClass = new (props: Record<string, unknown>) => DCLogic & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  renderVals(): any;
  didMount?(): void;
  willUnmount?(): void;
};

/** 로직 클래스를 한 번만 만들고, setState 때마다 다시 그려요. renderVals() 결과를 화면에서 v.xxx로 써요. */
export function useLogic(Logic: LogicClass, props: Record<string, unknown> = {}) {
  const [, force] = useReducer((x: number) => x + 1, 0);
  const [inst] = useState(() => new Logic(props));
  useEffect(() => {
    inst.attach(force);
    inst.didMount?.();
    return () => {
      inst.willUnmount?.();
      inst.attach(undefined);
    };
  }, [inst]);
  return inst.renderVals();
}
