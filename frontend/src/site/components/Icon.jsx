import React from 'react';

const paths = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  wrench: 'M14.5 6.5a5 5 0 0 0-6.3 6.3l-5 5a2 2 0 0 0 2.8 2.8l5-5a5 5 0 0 0 6.3-6.3l-3 3-3-3z',
  menu: 'M4 7h16M4 12h16M4 17h10',
  quote: 'M5 4h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-8l-5 4v-4H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 9h8M8 12.5h5',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4',
  phone: 'M6 3h4l2 5-3 2c1.5 3 3 4.500 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 4 5a2 2 0 0 1 2-2z',
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm-1 2 9 6 9-6',
  pin: 'M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2',
  close: 'm6 6 12 12M18 6 6 18',
  chevron: 'm6 9 6 6 6-6',
  left: 'm15 18-6-6 6-6',
  right: 'm9 18 6-6-6-6',
  plus: 'M12 5v14M5 12h14',
  check: 'm5 12.500 4.500 4.500L19 7',
  layers: 'm12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5',
  ruler: 'M4 16 16 4l4 4L8 20zM8 12l2 2m1-5 2 2m1-5 2 2',
  factory: 'M3 21V10l6 3V10l6 3V4h4l2 17zM7 17h2m3 0h2',
  clipboard: 'M9 4h6v3H9zM9 5H6v16h12V5h-3M9 12h6m-6 4h4',
  box: 'm12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5m-9 5v8',
  refresh: 'M20 11a8 8 0 0 0-14-4L4 9m0-5v5h5m-5 4a8 8 0 0 0 14 4l2-2m0 5v-5h-5',
  calendar: 'M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1zM4 10h16M8 3v4m8-4v4',
  shield: 'M12 3 4 6v5c0 5 3.500 8.500 8 10 4.500-1.500 8-5 8-10V6zm-3.500 9 2.500 2.500 4.500-5',
  landmark: 'M3 9 12 4l9 5M5 10v8m5-8v8m4-8v8m5-8v8M3 21h18',
  health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  cap: 'm12 4 10 5-10 5L2 9zM6 11.500V17c3 3 9 3 12 0v-5.500M22 9v6',
  utensils: 'M7 3v7a2 2 0 0 0 4 0V3M9 3v18M17 21V3c-3 1.500-3.500 7-3 10h3',
  drop: 'M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z',
  snow: 'M12 2v20M3.300 7l17.400 10M3.300 17 20.700 7M8.500 3.500 12 6l3.500-2.500M8.500 20.500 12 18l3.500 2.500',
  sliders: 'M4 7h8m4 0h4M4 17h4m4 0h8M14 5v4M10 15v4',
  compare: 'M7 4v16m10-16v16M3 9h8m2 6h8',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  share: 'M12 15V3m-5 5 5-5 5 5M5 12v9h14v-9',
  install: 'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm5 5v7m-3-3 3 3 3-3',
  users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zm-7 9a7 7 0 0 1 14 0M16 4.500a3.500 3.500 0 0 1 0 6.500m2 3a7 7 0 0 1 4 6',
  image: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8.500h.01',
  book: 'M4 5a8 4 0 0 1 8 1 8 4 0 0 1 8-1v14a8 4 0 0 0-8 1 8 4 0 0 0-8-1zm8 1v14',
  briefcase: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
  external: 'M13 5h6v6m0-6-9 9M18 14v5H5V6h5',
  zoom: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4M11 8v6M8 11h6',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 8v5m0-8h.01',
  up: 'M12 19V5m-6 6 6-6 6 6',
};

export default function Icon({ name, size = 20, className = '' }) {
  return (
    <svg className={`ic ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] || paths.box} />
    </svg>
  );
}
