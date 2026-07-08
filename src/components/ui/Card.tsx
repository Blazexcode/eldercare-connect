import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverable = false,
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-xl border border-zinc-100 p-5 shadow-sm transition-all duration-200 ${
        hoverable ? 'hover:shadow-md hover:border-zinc-200' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
export default Card;
