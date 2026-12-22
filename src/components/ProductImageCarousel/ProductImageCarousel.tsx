import React, { useCallback, useRef, useState } from "react";
import {
  Image,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

interface ProductImageCarouselProps {
  images?: Array<{ imagePath?: string }>;
  baseUrl: string;
  height?: number;
  imageStyle?: any;
}

const ProductImageCarousel: React.FC<ProductImageCarouselProps> = ({
  images,
  baseUrl,
  height = 210,
  imageStyle,
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const [slideWidth, setSlideWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides =
    Array.isArray(images) && images.length > 0
      ? images
      : [{ imagePath: "images/default-pro.jpg" }];
  const hasMultiple = slides.length > 1;

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    const measured = Math.round(e.nativeEvent.layout.width);
    if (measured > 0) {
      setSlideWidth((prev) => (prev !== measured ? measured : prev));
    }
  }, []);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (slideWidth <= 0) return;
      const offsetX = e.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offsetX / slideWidth);
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
      if (clamped !== activeIndex) {
        setActiveIndex(clamped);
      }
    },
    [slideWidth, slides.length, activeIndex],
  );

  const goToIndex = useCallback(
    (index: number) => {
      if (slideWidth <= 0) return;
      const clamped = Math.max(0, Math.min(slides.length - 1, index));
      setActiveIndex(clamped);
      scrollRef.current?.scrollTo({
        x: clamped * slideWidth,
        y: 0,
        animated: true,
      });
    },
    [slideWidth, slides.length],
  );

  if (!hasMultiple) {
    const imageUrl = `${baseUrl}/${slides[0]?.imagePath || "images/default-pro.jpg"}`;
    return (
      <View style={[styles.container, { height }]}>
        <Image
          source={{ uri: imageUrl }}
          style={[styles.singleImage, imageStyle]}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]} onLayout={handleLayout}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        style={[
          styles.scrollView,
          Platform.OS === "web"
            ? ({
                overflowX: "auto",
                overflowY: "hidden",
                scrollSnapType: "x mandatory",
                WebkitOverflowScrolling: "touch",
                touchAction: "pan-x pan-y",
              } as any)
            : null,
        ]}
        contentContainerStyle={
          slideWidth > 0 ? { width: slideWidth * slides.length, height } : undefined
        }
      >
        {slides.map((slide, index) => {
          const imageUrl = `${baseUrl}/${slide?.imagePath || "images/default-pro.jpg"}`;
          return (
            <View
              key={`${slide?.imagePath || "img"}-${index}`}
              style={[
                styles.slide,
                { width: slideWidth > 0 ? slideWidth : "100%", height },
                Platform.OS === "web"
                  ? ({
                      scrollSnapAlign: "center",
                      scrollSnapStop: "always",
                      flexShrink: 0,
                    } as any)
                  : null,
              ]}
            >
              <Image
                source={{ uri: imageUrl }}
                style={[styles.slideImage, imageStyle]}
                resizeMode="contain"
              />
            </View>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => goToIndex(activeIndex - 1)}
        disabled={activeIndex === 0}
        style={[
          styles.arrowButton,
          styles.arrowLeft,
          activeIndex === 0 && styles.arrowDisabled,
        ]}
        accessibilityLabel="Previous image"
      >
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path
            d="M15 18l-6-6 6-6"
            stroke="#223794"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => goToIndex(activeIndex + 1)}
        disabled={activeIndex === slides.length - 1}
        style={[
          styles.arrowButton,
          styles.arrowRight,
          activeIndex === slides.length - 1 && styles.arrowDisabled,
        ]}
        accessibilityLabel="Next image"
      >
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 18l6-6-6-6"
            stroke="#223794"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </TouchableOpacity>

      <View style={styles.dotsRow}>
        {slides.map((_, index) => {
          const isActive = index === activeIndex;
          return (
            <TouchableOpacity
              key={`dot-${index}`}
              onPress={() => goToIndex(index)}
              activeOpacity={0.8}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
              style={[styles.dot, isActive && styles.dotActive]}
              accessibilityLabel={`Image ${index + 1} of ${slides.length}`}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    position: "relative",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    width: "100%",
    height: "100%",
  },
  slide: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  slideImage: {
    width: "100%",
    height: "100%",
  },
  singleImage: {
    width: "100%",
    height: "100%",
  },
  arrowButton: {
    position: "absolute",
    top: "50%",
    marginTop: -15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  arrowLeft: {
    left: 8,
  },
  arrowRight: {
    right: 8,
  },
  arrowDisabled: {
    opacity: 0.35,
  },
  dotsRow: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    zIndex: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },
  dotActive: {
    width: 18,
    backgroundColor: "#223794",
  },
});

export default ProductImageCarousel;
