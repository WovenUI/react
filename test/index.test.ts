import { describe, expect, test } from 'vitest';
import * as kit from '../src/index';
import { SIZE_MAP, TAG_MODIFIERS, VARIANTS, VARIANT_CLASSES, lookup } from '../src/utils/constants';

describe('package entry', () => {
  test('exports every component, hook, service and util', () => {
    expect(Object.keys(kit).sort()).toEqual(
      [
        'Accordion',
        'Alert',
        'Autocomplete',
        'Avatar',
        'AvatarGroup',
        'Badge',
        'Breadcrumb',
        'BtnGroup',
        'Button',
        'Card',
        'CellEmpty',
        'CellLink',
        'CellMuted',
        'CellNumber',
        'CellPerson',
        'CellTag',
        'CellText',
        'Checkbox',
        'ConfirmModal',
        'DataTable',
        'DescList',
        'DetailPage',
        'DialogHost',
        'DialogsService',
        'Divider',
        'Dot',
        'Drawer',
        'Dropdown',
        'EmptyState',
        'Field',
        'FieldGroup',
        'FieldMessage',
        'FormActions',
        'Icon',
        'InfoRow',
        'Input',
        'InputGroup',
        'LayerHost',
        'LayerService',
        'List',
        'ListItem',
        'ListPage',
        'Modal',
        'NotificationsService',
        'PageHeader',
        'Pagination',
        'Panel',
        'Popover',
        'Progress',
        'ProgressCircle',
        'Radio',
        'SIZE_MAP',
        'Segmented',
        'Select',
        'Sidebar',
        'SidebarLink',
        'Skeleton',
        'Spinner',
        'SplitButton',
        'Stat',
        'TAG_MODIFIERS',
        'TOOLTIP_ID',
        'TableSection',
        'Tabs',
        'Tag',
        'Text',
        'Textarea',
        'Timeline',
        'TimelineItem',
        'Title',
        'ToastRegion',
        'Toggle',
        'Toolbar',
        'TooltipHost',
        'TooltipService',
        'Topbar',
        'VARIANTS',
        'VARIANT_CLASSES',
        'WovenProvider',
        'WovenStorageService',
        'focusFirstControl',
        'isTopmostDialog',
        'lookup',
        'openDialog',
        'resetDialogStateForTesting',
        'useDialogs',
        'useLayer',
        'useNotifications',
        'useTooltip',
        'useWovenStorage',
      ].sort(),
    );
  });
});

describe('constants', () => {
  test('the maps match the Ember kit and are frozen', () => {
    expect(VARIANT_CLASSES).toEqual({ brand: 'brand', danger: 'danger', secondary: 'subtle', subtle: 'subtle', ghost: 'quiet', link: 'link' });
    expect(VARIANTS).toEqual(['brand', 'success', 'warning', 'danger', 'info']);
    expect(TAG_MODIFIERS).toEqual({ brand: 'brand', secondary: 'gray', success: 'success', warning: 'warning', danger: 'danger', info: 'info' });
    expect(SIZE_MAP).toEqual({ xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' });
    for (const map of [VARIANT_CLASSES, VARIANTS, TAG_MODIFIERS, SIZE_MAP]) expect(Object.isFrozen(map)).toBe(true);
  });

  test('lookup reads own keys of string words only', () => {
    expect(lookup(SIZE_MAP, 'xl')).toBe('lg');
    expect(lookup(SIZE_MAP, 'md')).toBeUndefined();
    expect(lookup(SIZE_MAP, 'toString')).toBeUndefined();
    expect(lookup(SIZE_MAP, 3)).toBeUndefined();
  });
});
