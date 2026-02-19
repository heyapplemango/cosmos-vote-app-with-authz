interface CopyIconProps {
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

const CopyIcon = ({ width = 16, height = 16, color = 'white', className = '' }: CopyIconProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g clipPath="url(#clip0_37_121)">
        <path
          d="M3.33333 10H2.66667C2.31304 10 1.9739 9.85953 1.72386 9.60949C1.47381 9.35944 1.33333 9.0203 1.33333 8.66668V2.66668C1.33333 2.31305 1.47381 1.97392 1.72386 1.72387C1.9739 1.47382 2.31304 1.33334 2.66667 1.33334H8.66666C9.02029 1.33334 9.35943 1.47382 9.60947 1.72387C9.85952 1.97392 10 2.31305 10 2.66668V3.33334M7.33333 6.00001H13.3333C14.0697 6.00001 14.6667 6.59696 14.6667 7.33334V13.3333C14.6667 14.0697 14.0697 14.6667 13.3333 14.6667H7.33333C6.59695 14.6667 6 14.0697 6 13.3333V7.33334C6 6.59696 6.59695 6.00001 7.33333 6.00001Z"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_37_121">
          <rect width={width} height={height} fill={color} />
        </clipPath>
      </defs>
    </svg>
  );
};

export default CopyIcon;
