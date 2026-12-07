export interface SpringChannel {
  value: number;
  velocity: number;
}

export const stepSpring = (
  channel: SpringChannel,
  target: number,
  deltaSeconds: number,
  stiffness = 175,
  damping = 24,
): SpringChannel => {
  const acceleration = stiffness * (target - channel.value) - damping * channel.velocity;
  const velocity = channel.velocity + acceleration * deltaSeconds;
  return {
    value: channel.value + velocity * deltaSeconds,
    velocity,
  };
};
