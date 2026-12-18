import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetFooter,
  type BottomSheetFooterProps as NativeBottomSheetFooterProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import type React from 'react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BackHandler,
  Keyboard,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { FontSize, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toastConfig } from '../toast';
import { ActionButton } from './ActionButton';
import { AppText as Text } from './AppText';
import { ModalHeader } from './ModalHeader';
import { BottomSheetInternalContext } from './BottomSheetContext';
import { useModalRequestCloseContext } from './ModalRequestCloseContext';

interface BottomSheetBaseProps {
  visible: boolean;
  onClose: () => void;
  /** 弹层动画完成并从 portal 移除后的回调 */
  onDismiss?: () => void;
  title: string;
  /**
   * 弹层内容。内容区可用宽度为 sheet 内宽减去两侧 Spacing.base（16dp）留白；children 根节点默认拉伸占满该宽度，
   * 与标题对齐。宿主不要在 children 根节点或滚动列表的 contentContainerStyle 上重复添加同级水平 padding/margin，
   * 也不要无业务需要地设置 maxWidth 或固定宽度。
   * 搜索框、卡片等子组件自身的内部留白不受此约束。
   */
  children: React.ReactNode;
  /** 确认按钮 loading */
  loading?: boolean;
  /** 确认按钮禁用 */
  disabled?: boolean;
  /** 是否暂时禁止关闭弹层（例如提交中的业务动作） */
  closeDisabled?: boolean;
  /** 是否启用 KeyboardAvoidingView，有输入框时传 true */
  avoidKeyboard?: boolean;
  /** 最大高度比例，默认 0.8 */
  maxHeightRatio?: number;
  /** 副标题，显示在标题下方 */
  subtitle?: string;
  /** 默认按内容调整高度并在达到上限时滚动；false 使用固定吸附高度。 */
  dynamicHeight?: boolean;
  /** 是否允许从内容区域直接拖动 BottomSheet。默认滚动型表单关闭，动态高度弹窗开启。 */
  enableContentPanningGesture?: boolean;
}

type BottomSheetFooterProps =
  | {
      /** 提供时，Sunxu 在固定底栏渲染取消与确认按钮。 */
      confirmText?: string;
      cancelText?: string;
      onConfirm?: () => void;
      confirmDisabledHint?: string;
      confirmButtonColor?: string;
      footer?: never;
      renderFooter?: never;
    }
  | {
      /**
       * 自定义操作区；BottomSheet 会固定在滚动区之外并处理底部安全区。
       * Footer 包装区已有 Spacing.base（16dp）水平留白，footer 节点不要再添加同级外层水平 padding/margin。
       */
      footer: React.ReactNode;
      confirmText?: never;
      cancelText?: never;
      onConfirm?: never;
      confirmDisabledHint?: never;
      confirmButtonColor?: never;
      renderFooter?: never;
    }
  | {
      /** @deprecated 使用 footer。 */
      renderFooter: () => React.ReactNode;
      confirmText?: never;
      cancelText?: never;
      onConfirm?: never;
      confirmDisabledHint?: never;
      confirmButtonColor?: never;
      footer?: never;
    }
  | {
      confirmText?: never;
      cancelText?: never;
      onConfirm?: never;
      confirmDisabledHint?: never;
      confirmButtonColor?: never;
      footer?: never;
      renderFooter?: never;
    };

export type BottomSheetProps = BottomSheetBaseProps & BottomSheetFooterProps;

/**
 * Modal sheet backed by Gorhom's portal. The app root must mount one
 * BottomSheetModalProvider; do not nest another PortalProvider inside it or
 * the modal host is shadowed and the sheet will not render.
 */
export function BottomSheet({
  visible,
  onClose,
  onDismiss,
  title,
  children,
  confirmText,
  cancelText = '取消',
  onConfirm,
  loading = false,
  disabled = false,
  confirmDisabledHint,
  closeDisabled = false,
  avoidKeyboard = false,
  maxHeightRatio = 0.8,
  confirmButtonColor,
  subtitle,
  dynamicHeight = true,
  footer,
  renderFooter,
  enableContentPanningGesture = dynamicHeight,
}: BottomSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const sheetRef = useRef<BottomSheetModal>(null);
  // 区分"由 visible prop 触发的关闭"和"用户手势触发的关闭"
  const closedByPropRef = useRef(false);
  const wasVisibleRef = useRef(false);
  const closingRef = useRef(!visible);
  const restoreFrameRef = useRef<number | null>(null);
  const modalRequestClose = useModalRequestCloseContext();

  const snapPoints = useMemo(() => [`${Math.round(maxHeightRatio * 100)}%`], [maxHeightRatio]);
  const maxDynamicContentSize = useMemo(
    () => windowHeight * maxHeightRatio,
    [windowHeight, maxHeightRatio],
  );

  const cancelKeyboardRestore = useCallback(() => {
    if (restoreFrameRef.current === null) return;
    cancelAnimationFrame(restoreFrameRef.current);
    restoreFrameRef.current = null;
  }, []);

  const stopKeyboardRestore = useCallback(() => {
    closingRef.current = true;
    cancelKeyboardRestore();
  }, [cancelKeyboardRestore]);

  useLayoutEffect(() => {
    closingRef.current = !visible;
    return stopKeyboardRestore;
  }, [stopKeyboardRestore, visible]);

  useLayoutEffect(() => {
    if (!visible && wasVisibleRef.current && avoidKeyboard) Keyboard.dismiss();
    wasVisibleRef.current = visible;
  }, [avoidKeyboard, visible]);

  useEffect(() => {
    if (visible) {
      closedByPropRef.current = false;
      sheetRef.current?.present();
    } else {
      closedByPropRef.current = true;
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  useEffect(
    () => () => {
      // BottomSheetModal 通过 portal 渲染，父组件直接卸载时需要主动 dismiss，
      // 否则弹层可能残留在当前页面上方。
      stopKeyboardRestore();
      closedByPropRef.current = true;
      sheetRef.current?.dismiss();
    },
    [stopKeyboardRestore],
  );

  const handleClose = useCallback(() => {
    if (closeDisabled) return;
    stopKeyboardRestore();
    if (avoidKeyboard) Keyboard.dismiss();
    onClose();
  }, [avoidKeyboard, closeDisabled, onClose, stopKeyboardRestore]);

  // Android 返回键关闭弹窗（gorhom 不内置此行为）
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleClose();
      return true;
    });
    return () => sub.remove();
  }, [handleClose, visible]);

  useEffect(() => {
    if (!visible || !modalRequestClose) return;
    return modalRequestClose.registerRequestCloseHandler(handleClose);
  }, [handleClose, visible, modalRequestClose]);

  useEffect(() => {
    if (!visible || !avoidKeyboard || Platform.OS !== 'android') return;
    const sub = Keyboard.addListener('keyboardDidHide', () => {
      if (closingRef.current) return;
      cancelKeyboardRestore();
      // Only restore the sheet height while the same presentation is open.
      restoreFrameRef.current = requestAnimationFrame(() => {
        restoreFrameRef.current = null;
        if (!closingRef.current) sheetRef.current?.snapToIndex(0);
      });
    });
    return () => {
      sub.remove();
      cancelKeyboardRestore();
    };
  }, [visible, avoidKeyboard, cancelKeyboardRestore]);

  const handleDismiss = useCallback(() => {
    stopKeyboardRestore();
    // 手势下滑关闭时同步 visible 状态；prop 触发的关闭不重复调用
    if (!closedByPropRef.current) {
      onClose();
    }
    onDismiss?.();
  }, [onClose, onDismiss, stopKeyboardRestore]);

  const handleAnimate = useCallback((_fromIndex: number, toIndex: number) => {
    if (toIndex === -1) stopKeyboardRestore();
  }, [stopKeyboardRestore]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.45}
        pressBehavior={closeDisabled ? 'none' : 'close'}
        onPress={closeDisabled ? undefined : stopKeyboardRestore}
      />
    ),
    [closeDisabled, stopKeyboardRestore],
  );

  const headerEl = (
    <ModalHeader
      title={title}
      subtitle={subtitle}
      onClose={handleClose}
      closeDisabled={closeDisabled}
      testID="bottom-sheet-header"
    />
  );

  const footerContent = footer ?? renderFooter?.();
  const hasFooter = Boolean(confirmText) || footerContent != null;
  const bodyPadBottom = confirmText || footerContent != null ? Spacing.base : insets.bottom || 16;
  // 手势导航区/底部横条不能压住操作按钮：系统 inset 之外再保底一段间距，
  // 并在有 inset 时追加一层留白，避免部分 ROM 只返回导航条高度时的贴边。
  const footerInset = Math.max(insets.bottom, Spacing.xl) + Spacing.xs;
  const footerSurface = useMemo(() => ({
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    paddingBottom: footerInset,
  }), [colors.surface, colors.border, footerInset]);
  const confirmButtonDisabled = disabled && !loading;
  const visibleDisabledHint = confirmButtonDisabled
    ? (confirmDisabledHint ?? '请先完善必填项或处理页面提示后再提交')
    : undefined;

  const footerEl = useMemo(() => (
    <>
      {confirmText && (
        <View style={[styles.confirmFooter, footerSurface]}>
          {visibleDisabledHint ? (
            <Text style={[styles.disabledHint, { color: colors.error }]}>
              {visibleDisabledHint}
            </Text>
          ) : null}
          <View style={styles.footerButtons}>
            <ActionButton
              variant="outlined"
              style={styles.footerButtonFlex}
              onPress={handleClose}
              disabled={closeDisabled}
            >
              {cancelText}
            </ActionButton>
            <ActionButton
              variant={confirmButtonDisabled ? 'secondary' : 'primary'}
              buttonColor={confirmButtonDisabled ? undefined : confirmButtonColor}
              style={styles.footerButtonFlex}
              onPress={onConfirm}
              disabled={disabled || loading}
              loading={loading}
              accessibilityHint={visibleDisabledHint}
            >
              {confirmText}
            </ActionButton>
          </View>
        </View>
      )}
      {!confirmText && footerContent != null && (
        <View style={[styles.footer, footerSurface]}>{footerContent}</View>
      )}
    </>
  ), [confirmText, visibleDisabledHint, footerSurface, closeDisabled, handleClose,
    cancelText, confirmButtonDisabled, confirmButtonColor, onConfirm, disabled,
    loading, footerContent]);

  const renderSheetFooter = useMemo(() => function SheetFooter({
    animatedFooterPosition,
  }: NativeBottomSheetFooterProps) {
    return <BottomSheetFooter animatedFooterPosition={animatedFooterPosition}>{footerEl}</BottomSheetFooter>;
  }, [footerEl]);

  // NOTE:
  // Android 需要用 interactive + adjustPan 才会在输入时抬升弹窗；
  // 再配合 keyboardDidHide 时 snapToIndex(0) 兜底，修复收起后不回落的问题。
  const keyboardBehavior = avoidKeyboard
    ? Platform.OS === 'ios'
      ? 'extend'
      : 'interactive'
    : undefined;
  const androidKeyboardInputMode =
    avoidKeyboard && Platform.OS === 'android' ? 'adjustPan' : undefined;

  return (
    <BottomSheetModal
      ref={sheetRef}
      {...(dynamicHeight
        ? { enableDynamicSizing: true, maxDynamicContentSize, footerComponent: hasFooter ? renderSheetFooter : undefined }
        : { snapPoints, enableDynamicSizing: false })}
      enablePanDownToClose={!closeDisabled}
      enableContentPanningGesture={enableContentPanningGesture}
      stackBehavior="push"
      onAnimate={handleAnimate}
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      backgroundStyle={[styles.sheet, { backgroundColor: colors.surface }]}
      handleIndicatorStyle={{ backgroundColor: colors.border }}
      keyboardBehavior={keyboardBehavior}
      keyboardBlurBehavior={avoidKeyboard ? 'restore' : 'none'}
      enableBlurKeyboardOnGesture={avoidKeyboard}
      android_keyboardInputMode={androidKeyboardInputMode}
    >
      <BottomSheetInternalContext.Provider value={true}>
        {dynamicHeight ? (
          <BottomSheetScrollView
            style={styles.bodyScroll}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            stickyHeaderIndices={[0]}
            enableFooterMarginAdjustment={hasFooter}
            showsVerticalScrollIndicator={false}
          >
            {headerEl}
            <View style={[styles.body, { paddingBottom: bodyPadBottom }]}>{children}</View>
          </BottomSheetScrollView>
        ) : (
          <>
            {headerEl}
            <BottomSheetScrollView
              style={styles.bodyScroll}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.body, { paddingBottom: bodyPadBottom }]}
            >
              {children}
            </BottomSheetScrollView>
            {footerEl}
          </>
        )}
        <Toast
          config={toastConfig}
          topOffset={Math.max(insets.top, Spacing.base) + Spacing.sm}
        />
      </BottomSheetInternalContext.Provider>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  bodyScroll: { flexShrink: 1 },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  // Shared with ModalHeader and footer; host children use this inner width directly.
  body: {
    paddingHorizontal: Spacing.base,
    alignItems: 'stretch',
    gap: Spacing.md,
  },
  footer: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: Spacing.sm,
    // Footer content shares the body/header gutter; do not add another outer inset in callers.
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexShrink: 0,
  },
  confirmFooter: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexShrink: 0,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  footerButtonFlex: {
    flex: 1,
  },
  disabledHint: {
    fontSize: FontSize.xs,
    lineHeight: 18,
    marginBottom: Spacing.xs,
  },
});
