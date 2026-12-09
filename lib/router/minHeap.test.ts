import { describe, expect, it } from "vitest";
import { MinHeap } from "./minHeap";

describe("MinHeap", () => {
  it("pops items smallest priority first", () => {
    const heap = new MinHeap<string>();
    [5, 1, 4, 2, 3].forEach((n) => heap.push("item" + n, n));

    const order = [];
    while (heap.size > 0) order.push(heap.pop()!.priority);

    expect(order).toEqual([1, 2, 3, 4, 5]);
  });

  it("returns undefined when empty", () => {
    expect(new MinHeap<number>().pop()).toBeUndefined();
  });

  it("keeps the value with its priority", () => {
    const heap = new MinHeap<{ station: string }>();
    heap.push({ station: "127" }, 30);
    expect(heap.pop()).toEqual({ priority: 30, value: { station: "127" } });
  });
});
