export type RoomTooltipPosition = {
  left: string;
  top: string;
  width: string;
  maxHeight: string;
};

export function getRoomTooltipPosition(target: HTMLElement): RoomTooltipPosition {
  const room = target.closest<HTMLElement>("[data-boogi-room]");
  const roomBounds = room?.getBoundingClientRect();
  const targetBounds = target.getBoundingClientRect();
  if (!roomBounds) {
    return { left: "8px", top: "8px", width: "250px", maxHeight: "190px" };
  }

  const width = Math.max(120, Math.min(250, roomBounds.width - 16));
  const maxHeight = Math.max(100, Math.min(190, roomBounds.height - 16));
  const targetLeft = targetBounds.left - roomBounds.left;
  const rightCandidate = targetLeft + targetBounds.width + 8;
  const left = rightCandidate + width <= roomBounds.width - 8
    ? rightCandidate
    : Math.max(8, targetLeft - width - 8);
  const top = Math.max(8, Math.min(
    targetBounds.top - roomBounds.top,
    roomBounds.height - maxHeight - 8,
  ));

  return {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    maxHeight: `${maxHeight}px`,
  };
}
