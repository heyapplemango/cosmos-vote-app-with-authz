interface RefreshIconProps {
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

const RefreshIcon = ({
  width = 16,
  height = 16,
  color = 'white',
  className = '',
}: RefreshIconProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g clipPath="url(#clip0_54_174)">
        <path
          d="M15.3334 2.66668V6.66668M15.3334 6.66668H11.3334M15.3334 6.66668L12.24 3.76001C11.5235 3.04315 10.6371 2.51948 9.66348 2.23786C8.68986 1.95624 7.66076 1.92584 6.67221 2.14952C5.68366 2.37319 4.76789 2.84363 4.01033 3.51696C3.25278 4.19028 2.67813 5.04453 2.34002 6.00001M0.666687 13.3333V9.33334M0.666687 9.33334H4.66669M0.666687 9.33334L3.76002 12.24C4.47652 12.9569 5.36294 13.4805 6.33656 13.7622C7.31018 14.0438 8.33928 14.0742 9.32783 13.8505C10.3164 13.6268 11.2322 13.1564 11.9897 12.4831C12.7473 11.8097 13.3219 10.9555 13.66 10"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_54_174">
          <rect width={width} height={height} fill={color} />
        </clipPath>
      </defs>
    </svg>
  );
};

export default RefreshIcon;
