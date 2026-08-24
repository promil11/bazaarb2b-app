import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Easing, FlatList, Image, Linking, Modal, Platform, Text, TouchableOpacity, View } from "react-native";
import { Badge } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import io, { Socket } from 'socket.io-client';
import { baseURL } from '@envModule';
import styles from ".";
import NotificationIcon from "../../components/Icons/Notification/Notification";
import { getNotificationList, notificationStatus } from "../../redux/slices/notification/notificationSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { getRelativeTime, isAdmin, isValidJSON, messageToDisplay, shareLoginLink, getImpersonationLoginLink } from "../../Util/Utilities";

const Notification = () => {
  const route = useRoute();
  const toast = useToast();
  const dispatch: AppDispatch = useDispatch();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [isOpen, setIsOpen] = useState(false);
  const [newNotifications, setNewNotifications] = useState<any[]>([]);
  const session = useSelector((state: RootState) => state.auth.session);
  const userNotifications = useSelector((state: RootState) => state.notification.userNotifications);
  const [filteredList, setFilteredList] = useState(userNotifications);

  // Socket is stored in a ref so it is scoped to the component and does not leak
  const socketRef = useRef<Socket | null>(null);

  const userId = session?.userDetails?.userId;
  const closeDropdown = useCallback(() => { setIsOpen(false); }, []);
  const toggleDropdown = useCallback(() => { setIsOpen((prev) => !prev); }, []);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const notificationsCount = userNotifications?.filter((cou: any) => cou?.readStatus === 0) || [];

  useEffect(() => {
    const temp = userNotifications.filter((userInfo: any) => userInfo.readStatus !== 1);
    setFilteredList(temp);
  }, [userNotifications]);

  useEffect(() => {
    if (!userId) return;
    (dispatch(getNotificationList({ userId })) as any)
      .unwrap()
      .catch(() => {
        toast.show(t("toast.SomethingWentWrongWithTheNotifications"), {
          type: 'danger',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      });
  }, [userId]);

  // Socket lifecycle is tied to the component — created on mount, cleaned up on unmount
  useEffect(() => {
    if (!userId) return;

    // Create a fresh socket instance per mount
    const socket: Socket = io(`${baseURL}/backend`, {
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.emit("register", userId);

    socket.on("newNotification", async (data: any[]) => {
      setNewNotifications((prev) => [...prev, ...data]);
      await onDisplayNotification(data);
    });

    socket.on("connect_error", () => {
      // Socket connection failures are silent — the app works fine without real-time notifications
    });

    return () => {
      // Remove all listeners before disconnecting to prevent stacking
      socket.off("newNotification");
      socket.off("connect_error");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  async function onDisplayNotification(data: any[]) {
    try {

      const channelId = await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        sound: 'default',
        importance: AndroidImportance.HIGH,
      });

      for (const notification of data) {
        const notificationMsg = messageToDisplay(
          notification.messageType,
          notification.productInfo?.name,
          notification.productInfo?.id,
          '',
          notification.userInfo,
          notification.additionalInfo,
          t
        );
        await notifee.displayNotification({
          title: notificationMsg.heading,
          body: typeof notificationMsg.message === 'string' ? notificationMsg.message : notificationMsg.heading,
          data: {
            screen: notificationMsg.path,
            notificationId: notification.id,
          },
          android: {
            channelId,
            smallIcon: "ic_launcher",
            pressAction: { id: 'default' },
          },
        });
      }
    } catch {
      // Notification display errors are non-critical; silently ignore to avoid crashing
    }
  }

  useEffect(() => {
    const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        const screen = detail.notification?.data?.screen;
        const notificationId = detail.notification?.data?.notificationId;
        if (screen && notificationId) {
          (navigation as any).navigate(screen, { notificationId });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (notificationsCount.length > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.2,
            duration: 1000,
            easing: Easing.bounce,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.bounce,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [notificationsCount.length]);

  const handleMarkAsRead = useCallback((notifyId: any) => {
    const status = { readStatus: 1 };
    (dispatch(notificationStatus({ notifyId, status })) as any)
      .unwrap()
      .catch(() => {
        toast.show(t("toast.SomethingWentWrongWithTheNotifications"), {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      });
  }, [dispatch, toast, t]);

  const images: Record<string, any> = {
    'registration': require('../../assets/images/registration.png'),
    'documentation': require('../../assets/images/documentation.png'),
    'snack': require('../../assets/images/snack.png'),
    'grocery-store': require('../../assets/images/grocery-store.png'),
    'bell': require('../../assets/images/bell.png'),
  };

  const renderNotificationItem = useCallback(({ item }: any) => {
    const imageName = messageToDisplay(item.messageType, "", "", "", "", "", t).image;
    const imageSource = images[imageName];
    const { path: screen } = messageToDisplay(
      item.messageType,
      item.productInfo?.name,
      item.productInfo,
      route.name,
      item.userInfo,
      isValidJSON(item.additionalInfo) ? JSON.parse(item.additionalInfo) : item.additionalInfo,
      t
    );

    return (
      <TouchableOpacity
        style={styles.notificationItem}
        onPress={() => {
          handleMarkAsRead(item.id);
          closeDropdown();
          if (screen?.includes("manage")) {
            getImpersonationLoginLink(userId, "notifications/inventory").then((url) => {
              Linking.openURL(url).catch(() => {});
            });
          } else if (screen?.startsWith("ProductDetails/")) {
            const encodedObjectString = screen.split("ProductDetails/")[1];
            try {
              const parsedObject = JSON.parse(decodeURIComponent(encodedObjectString));
              (navigation as any).navigate("ProductDetails", { item: parsedObject });
            } catch {
              // Navigation target could not be parsed — skip
            }
          } else {
            (navigation as any).navigate(screen);
          }
        }}
      >
        <View style={styles.notificationRow}>
          {imageSource ? (
            <Image source={imageSource} style={styles.notificationImage} />
          ) : (
            <Text style={{ marginRight: 12 }}>Loading...</Text>
          )}
          <View style={styles.textContainer}>
            <Text style={styles.notificationHeading}>
              {messageToDisplay(item.messageType, "", "", "", "", "", t).heading}
            </Text>
            <Text style={styles.notificationTime}>
              {getRelativeTime(item.createdAt, t)}
            </Text>
            {item.messageType !== 0 && (
              <Text style={styles.notificationMessage}>
                {messageToDisplay(
                  item.messageType,
                  item.productInfo?.name,
                  item.productInfo?.slug,
                  route.name,
                  item.userInfo,
                  isValidJSON(item.additionalInfo) ? JSON.parse(item.additionalInfo) : item.additionalInfo,
                  t
                ).message}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [handleMarkAsRead, closeDropdown, userId, navigation, route.name, t]);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={toggleDropdown}>
        <NotificationIcon />
        {notificationsCount.length > 0 ? (
          <Animated.View
            style={{
              position: "absolute",
              bottom: 25,
              left: 10,
              transform: [{ scale: scaleAnim }],
            }}
          >
            <Badge style={styles.notificationBadge}>
              {notificationsCount.length >= 50 ? "50+" : notificationsCount.length}
            </Badge>
          </Animated.View>
        ) : null}
      </TouchableOpacity>
      <Modal
        transparent={true}
        visible={isOpen}
        animationType="fade"
        onRequestClose={closeDropdown}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={closeDropdown}
        >
          <View style={styles.dropdown}>
            {filteredList.length > 0 ? (
              <FlatList
                data={filteredList}
                renderItem={renderNotificationItem}
                keyExtractor={(item: any) => item.id.toString()}
                contentContainerStyle={styles.notificationList}
                style={{ maxHeight: 248 }}
              />
            ) : (
              <TouchableOpacity style={styles.notificationItem}>
                <View style={styles.notificationRow}>
                  <Image source={images["bell"]} style={styles.notificationImage} />
                  <View style={styles.textContainer}>
                    <Text style={styles.notificationHeading}>
                      {messageToDisplay("", "", "", "", "", "", t).heading}
                    </Text>
                    <Text style={styles.notificationTime}>
                      {getRelativeTime(new Date(), t)}
                    </Text>
                    <Text style={styles.notificationMessage}>
                      {messageToDisplay("", "", "", "", "", "", t)?.message}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => {
                const navUrl = isAdmin(session, session?.user?.accessToken)
                  ? "/manage/notifications"
                  : "/notifications";
                getImpersonationLoginLink(userId, navUrl).then((url) => {
                  Linking.openURL(url).catch(() => {});
                });
              }}
            >
              <Text style={styles.viewAllText}>{t("popupmessage.VIEWALLNOTIFICATIONS")}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default Notification;
