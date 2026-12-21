import React, { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import DeleteAdminIcon from '../Icons/DeleteAdmin/DeleteAdmin';
import DisapproveAdminIcon from '../Icons/DisapproveAdmin/DisapproveAdmin';
import EditAdminIcon from '../Icons/EditAdmin/EditAdmin';
import PersonApproveIcon from '../Icons/PersonApprove/PersonApprove';
import ShareAdminIcon from '../Icons/ShareAdmin/ShareAdmin';
import VisibleAdminIcon from '../Icons/VisibleAdmin/VisibleAdmin';

const MENU_WIDTH = 218;
const ITEM_HEIGHT = 48;

const ActionMenu = ({ isVisible, onClose, position, options }: any) => {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const animValue = useRef(new Animated.Value(0)).current;

  const validOptions = useMemo(
    () => (Array.isArray(options) ? options.filter((o: any) => o && o.label) : []),
    [options],
  );

  useEffect(() => {
    if (isVisible) {
      animValue.setValue(0);
      Animated.spring(animValue, {
        toValue: 1,
        friction: 8,
        tension: 95,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [isVisible, animValue]);

  if (!isVisible) return null;

  const estimatedHeight = validOptions.length * ITEM_HEIGHT + 16;
  const rawX = Number(position?.x ?? 16);
  const rawY = Number(position?.y ?? 60);

  const safeLeft = Math.max(12, Math.min(rawX, Math.max(12, width - MENU_WIDTH - 12)));
  const overflowsBottom = rawY + estimatedHeight > height - 20;
  const safeTop = overflowsBottom
    ? Math.max(16, rawY - estimatedHeight - 10)
    : Math.max(16, Math.min(rawY, Math.max(16, height - estimatedHeight - 16)));

  const resolveOptionMeta = (label: string) => {
    switch (label) {
      case `${t('adminMenu.orderSection.View')}`:
        return { Icon: VisibleAdminIcon, badgeBg: '#EEF2FF', textColor: '#0F172A' };
      case `${t('adminMenu.orderSection.Edit')}`:
        return { Icon: EditAdminIcon, badgeBg: '#EEF2FF', textColor: '#0F172A' };
      case `${t('adminMenu.orderSection.DeletePermanantely')}`:
      case `${t('adminMenu.orderSection.Delete')}`:
        return { Icon: DeleteAdminIcon, badgeBg: '#FEF2F2', textColor: '#DC2626' };
      case `${t('adminMenu.orderSection.ShareLoginLink')}`:
        return { Icon: ShareAdminIcon, badgeBg: '#EEF2FF', textColor: '#0F172A' };
      case `${t('adminMenu.orderSection.Approve')}`:
      case 'Enable':
        return { Icon: PersonApproveIcon, badgeBg: '#ECFDF5', textColor: '#059669' };
      case `${t('adminMenu.orderSection.Disapprove')}`:
      case 'Disable':
        return { Icon: DisapproveAdminIcon, badgeBg: '#FFFBEB', textColor: '#B45309' };
      default:
        return { Icon: EditAdminIcon, badgeBg: '#EEF2FF', textColor: '#0F172A' };
    }
  };

  const renderOption = (option: any, index: number) => {
    const { Icon, badgeBg, textColor } = resolveOptionMeta(option.label);
    const isLast = index === validOptions.length - 1;

    return (
      <TouchableOpacity
        key={option.label}
        onPress={option.onPress}
        activeOpacity={0.7}
        style={[styles.menuItem, !isLast && styles.menuItemBorder]}
      >
        <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
          <Icon width={16} height={16} />
        </View>
        <Text style={[styles.menuText, { color: textColor }]} numberOfLines={1}>
          {option.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const scale = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });
  const translateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [overflowsBottom ? 8 : -8, 0],
  });

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.menuContainer,
            {
              top: safeTop,
              left: safeLeft,
              width: MENU_WIDTH,
              opacity: animValue,
              transform: [{ scale }, { translateY }],
            },
          ]}
        >
          {validOptions.map(renderOption)}
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.16)',
  },
  menuContainer: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.14,
        shadowRadius: 24,
      },
      android: {
        elevation: 10,
      },
      web: {
        boxShadow: '0 14px 34px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.06)',
      } as any,
    }),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    marginLeft: 10,
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
  },
});

export default ActionMenu;
