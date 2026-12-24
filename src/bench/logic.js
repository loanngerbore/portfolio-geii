// The early design (DDC p. 116) used decimal 21. KAH_EMTT_V2 and the
// oscilloscope traces (DDV pp. 51–52) identify EQ21 as 0x21, or 0xA1 with horn.
export const team = 0x21;

export function encodeKart(powerInput, steeringInput, horn) {
  const power = Math.floor(powerInput * 8 / 1024);
  const steering = Math.floor(steeringInput * 31 / 1024);
  return {
    address: (Number(horn) << 7) | team,
    data: (power << 5) | steering,
  };
}

export function receiveKart(frame) {
  if (!frame || (frame.address & 0x7f) !== team) return { received: false, power: 0 };
  return {
    received: true,
    power: (frame.data >> 5) & 7,
    steering: frame.data & 31,
    horn: Boolean(frame.address & 0x80),
  };
}

// TDB_DDC_EQ21 pp. 21–23. Use integer mV so the two switching points
// are exact. At equality the analog comparator is left indeterminate.
export function readThermometer(millivolts, reversed) {
  const cold = millivolts === 360 ? null : millivolts < 360;
  const hot = millivolts === 390 ? null : reversed ? millivolts < 390 : millivolts > 390;
  const warm = cold || hot ? false : cold === null || hot === null ? null : true;
  return { cold, warm, hot };
}
