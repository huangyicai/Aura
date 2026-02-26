import { forwardRef } from "react";

interface SvgIconProps {
  className?: string;
}

// 对话图标 - 清晰的气泡
export const ChatIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 10H16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 14H13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
);
ChatIcon.displayName = "ChatIcon";

// 扩展图标 - 四宫格
export const ExtensionsIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="3"
        y="3"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="13"
        y="3"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="3"
        y="13"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="13"
        y="13"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
);
ExtensionsIcon.displayName = "ExtensionsIcon";

// 设置图标 - 齿轮
export const SettingsIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M19.4 15C19.2784 15.3006 19.2314 15.6279 19.2643 15.9515C19.2972 16.2751 19.4089 16.5847 19.5889 16.85C19.7688 17.1153 20.0114 17.3282 20.2949 17.4687C20.5785 17.6092 20.8935 17.6728 21.2084 17.6533C21.5232 17.6338 21.8276 17.532 22.0898 17.3577C22.352 17.1835 22.5629 16.9428 22.7022 16.6606C22.8416 16.3784 22.9045 16.0644 22.8854 15.7505C22.8663 15.4365 22.7658 15.1329 22.5927 14.8713M19.4 9C19.5216 8.69944 19.5686 8.37214 19.5357 8.04849C19.5028 7.72484 19.3911 7.41529 19.2111 7.15001C19.0312 6.88473 18.7886 6.67182 18.5051 6.53131C18.2215 6.3908 17.9065 6.32719 17.5916 6.34669C17.2768 6.36619 16.9724 6.46803 16.7102 6.64227C16.448 6.81652 16.2371 7.05717 16.0978 7.33937C15.9584 7.62158 15.8955 7.93561 15.9146 8.24954C15.9337 8.56348 16.0342 8.86709 16.2073 9.1287M4.6 15C4.72162 15.3006 4.7686 15.6279 4.73574 15.9515C4.70288 16.2751 4.59119 16.5847 4.41123 16.85C4.23127 17.1153 3.98872 17.3282 3.70516 17.4687C3.42161 17.6092 3.10665 17.6728 2.79177 17.6533C2.47689 17.6338 2.17245 17.532 1.91027 17.3577C1.64808 17.1835 1.4372 16.9428 1.29786 16.6606C1.15852 16.3784 1.09561 16.0644 1.11469 15.7505C1.13378 15.4365 1.23427 15.1329 1.40736 14.8713M4.6 9C4.47838 8.69944 4.4314 8.37214 4.46426 8.04849C4.49712 7.72484 4.60881 7.41529 4.78877 7.15001C4.96873 6.88473 5.21128 6.67182 5.49484 6.53131C5.77839 6.3908 6.09335 6.32719 6.40823 6.34669C6.72311 6.36619 7.02755 6.46803 7.28973 6.64227C7.55192 6.81652 7.7628 7.05717 7.90214 7.33937C8.04148 7.62158 8.10439 7.93561 8.08531 8.24954C8.06622 8.56348 7.96573 8.86709 7.79264 9.1287"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 2V4M12 20V22M2 12H4M20 12H22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
);
SettingsIcon.displayName = "SettingsIcon";

// 新建图标 - 加号
export const PlusIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 5V19M5 12H19"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
);
PlusIcon.displayName = "PlusIcon";

// 月亮图标
export const MoonIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
);
MoonIcon.displayName = "MoonIcon";

// 太阳图标
export const SunIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
);
SunIcon.displayName = "SunIcon";

// 登出图标
export const LogoutIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16 17L21 12L16 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 12H9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 17V19C16 19.5304 15.7893 20.0391 15.4142 20.4142C15.0391 20.7893 14.5304 21 14 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H14C14.5304 3 15.0391 3.21071 15.4142 3.58579C15.7893 3.96086 16 4.46957 16 5V7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
);
LogoutIcon.displayName = "LogoutIcon";

// 需求管理图标 - 文档列表
export const RequirementsIcon = forwardRef<SVGSVGElement, SvgIconProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5C15 6.10457 14.1046 7 13 7H11C9.89543 7 9 6.10457 9 5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12H15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 16H13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
);
RequirementsIcon.displayName = "RequirementsIcon";
