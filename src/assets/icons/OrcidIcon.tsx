import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const OrcidIcon: React.FC<IconProps> = ({ size = 20, className = '', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 256 256"
    fill="currentColor"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M128 0C57.31 0 0 57.31 0 128s57.31 128 128 128 128-57.31 128-128S198.69 0 128 0zM70.83 62.81c6.51 0 11.79 5.28 11.79 11.79s-5.28 11.79-11.79 11.79-11.79-5.28-11.79-11.79 5.28-11.79 11.79-11.79zm-9.36 41.25h18.72v94.13H61.47V104.06zm53.47 0h37.49c32.73 0 49.62 20.35 49.62 47.06 0 28.51-19.46 47.07-50.62 47.07h-36.49V104.06zm18.72 16.03v62.07h16.71c20.35 0 31.95-10.63 31.95-31.04 0-19.38-11.19-31.03-31.39-31.03h-17.27z" />
  </svg>
);
