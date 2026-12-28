// The skyline and the view through the studio window share the same horizon.
export function palette(dark) {
  return dark
    ? { sky: '#20264c', horizon: '#866797', far: '#55548b', near: '#383b69', city: '#15182f', windows: '#b5bcef' }
    : { sky: '#adcffa', horizon: '#fff0de', far: '#b3bde1', near: '#8096ca', city: '#38476e', windows: '#a9c4f5' };
}

export function skyGradient(dark) {
  const { sky, horizon } = palette(dark);
  return `<defs><linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/>
  </linearGradient></defs>`;
}
