import React, { useRef } from 'react';
import { Image } from 'react-native';

const FastImage = React.forwardRef((props, ref) => {
  const { source, resizeMode, style, onLoadStart, onLoad, onError, ...rest } = props;

  // Cache source object references by URI to prevent react-native-web from
  // reloading identical images on every render (which caused the blinking loop).
  const cachedSourceRef = useRef(null);

  let imageSource = source;
  if (source && typeof source === 'object' && source.uri) {
    if (cachedSourceRef.current && cachedSourceRef.current.uri === source.uri) {
      imageSource = cachedSourceRef.current;
    } else {
      // Only carry uri + headers — drop the FastImage-specific `cache` field
      // which react-native-web doesn't understand.
      imageSource = { uri: source.uri, ...(source.headers ? { headers: source.headers } : {}) };
      cachedSourceRef.current = imageSource;
    }
  }

  return (
    <Image
      ref={ref}
      source={imageSource}
      resizeMode={resizeMode || 'cover'}
      style={style}
      onLoadStart={onLoadStart}
      onLoad={onLoad}
      onError={onError}
      {...rest}
    />
  );
});

FastImage.resizeMode = {
  contain: 'contain',
  cover: 'cover',
  stretch: 'stretch',
  center: 'center',
};

FastImage.priority = {
  low: 'low',
  normal: 'normal',
  high: 'high',
};

FastImage.cacheControl = {
  immutable: 'immutable',
  web: 'web',
  cacheOnly: 'cacheOnly',
};

export default FastImage;
export { FastImage };
