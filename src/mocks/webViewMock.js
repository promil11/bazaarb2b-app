import React from 'react';

const WebView = React.forwardRef((props, ref) => {
  const { source, style, ...rest } = props;
  const uri = source && source.uri ? source.uri : '';

  return (
    <iframe
      ref={ref}
      src={uri}
      style={{
        border: 'none',
        width: '100%',
        height: '100%',
        ...style,
      }}
      {...rest}
    />
  );
});

export default WebView;
export { WebView };
