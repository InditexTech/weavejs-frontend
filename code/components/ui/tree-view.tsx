// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronRight } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { WeaveUser } from "@inditextech/weave-types";

const treeVariants = cva(
  "group hover:before:opacity-100 before:absolute before:rounded-none before:left-0 px-2 before:w-full before:opacity-0 before:bg-[#f7f7f7] before:h-[2rem] before:-z-10",
);

const selectedTreeVariants = cva(
  "before:opacity-100 before:bg-[#f2f2f2] text-accent-foreground rounded-none",
);

const dragOverVariants = cva(
  "before:opacity-100 before:bg-primary/20 text-primary-foreground",
);

interface TreeDataItem {
  id: string;
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  selectedIcon?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  openIcon?: any;
  children?: TreeDataItem[];
  status?: React.ReactNode;
  actions?: React.ReactNode;
  disabledActions?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  draggable?: boolean;
  droppable?: boolean;
  /** Added to the row of a leaf. */
  className?: string;
  lockInfo?: { user: WeaveUser; operation: string };
  editing?: boolean;
  onStartEdit?: () => void;
  onRename?: (name: string) => void;
  onCancelEdit?: () => void;
}

type TreeProps = React.HTMLAttributes<HTMLDivElement> & {
  data: TreeDataItem[] | TreeDataItem;
  initialSelectedItems?: string[];
  onSelectedItemsChange?: (items: string[]) => void;
  expandAll?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultNodeIcon?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultLeafIcon?: any;
  onDocumentDrag?: (sourceItem: TreeDataItem, targetItem: TreeDataItem) => void;
};

type HandleSelectChangeEvent = (
  e: React.MouseEvent<HTMLButtonElement | HTMLDivElement, MouseEvent>,
  item: TreeDataItem | undefined,
) => void;

const TreeView = React.forwardRef<HTMLDivElement, TreeProps>(
  (
    {
      data,
      initialSelectedItems = [],
      onSelectedItemsChange,
      expandAll,
      defaultLeafIcon,
      defaultNodeIcon,
      className,
      onDocumentDrag,
      ...props
    },
    ref,
  ) => {
    const [selectedItems, setSelectedItems] =
      React.useState<string[]>(initialSelectedItems);

    React.useEffect(() => {
      setSelectedItems(initialSelectedItems);
    }, [initialSelectedItems]);

    const [draggedItem, setDraggedItem] = React.useState<TreeDataItem | null>(
      null,
    );

    const handleSelectChange = React.useCallback(
      (
        e: React.MouseEvent<HTMLButtonElement | HTMLDivElement, MouseEvent>,
        item: TreeDataItem | undefined,
      ) => {
        const selectedItemsSet = new Set(selectedItems);

        const addMultiple = e.ctrlKey || e.metaKey;

        if (selectedItemsSet.has(item?.id ?? "") && addMultiple) {
          selectedItemsSet.delete(item?.id ?? "");
        } else if (!selectedItemsSet.has(item?.id ?? "") && addMultiple) {
          selectedItemsSet.add(item?.id ?? "");
        } else if (selectedItemsSet.has(item?.id ?? "") && !addMultiple) {
          selectedItemsSet.clear();
        } else if (!selectedItemsSet.has(item?.id ?? "") && !addMultiple) {
          selectedItemsSet.clear();
          selectedItemsSet.add(item?.id ?? "");
        }

        setSelectedItems(Array.from(selectedItemsSet));
        onSelectedItemsChange?.(Array.from(selectedItemsSet));
      },
      [selectedItems, onSelectedItemsChange],
    );

    const handleDragStart = React.useCallback((item: TreeDataItem) => {
      setDraggedItem(item);
    }, []);

    const handleDrop = React.useCallback(
      (targetItem: TreeDataItem) => {
        if (draggedItem && onDocumentDrag && draggedItem.id !== targetItem.id) {
          onDocumentDrag(draggedItem, targetItem);
        }
        setDraggedItem(null);
      },
      [draggedItem, onDocumentDrag],
    );

    const expandedItemIds = React.useMemo(() => {
      if (expandAll) {
        // every group open, whatever is selected
        const open: string[] = [];
        const collect = (items: TreeDataItem[] | TreeDataItem) => {
          for (const item of Array.isArray(items) ? items : [items]) {
            if (item.children?.length) {
              open.push(item.id);
              collect(item.children);
            }
          }
        };
        collect(data);
        return open;
      }

      if (!initialSelectedItems) {
        return [] as string[];
      }

      const ids: string[] = [];

      function walkTreeItems(
        items: TreeDataItem[] | TreeDataItem,
        targetId: string,
      ) {
        if (items instanceof Array) {
          for (let i = 0; i < items.length; i++) {
            ids.push(items[i]!.id);
            if (walkTreeItems(items[i]!, targetId) && !expandAll) {
              return true;
            }
            if (!expandAll) ids.pop();
          }
        } else if (!expandAll && items.id === targetId) {
          return true;
        } else if (items.children) {
          return walkTreeItems(items.children, targetId);
        }
      }

      initialSelectedItems.forEach((selectedItem) => {
        walkTreeItems(data, selectedItem);
      });

      return ids;
    }, [data, expandAll, initialSelectedItems]);

    return (
      <div className={cn("overflow-hidden relative", className)}>
        <TreeItem
          data={data}
          ref={ref}
          selectedItems={selectedItems}
          handleSelectChange={handleSelectChange}
          expandedItemIds={expandedItemIds}
          defaultLeafIcon={defaultLeafIcon}
          defaultNodeIcon={defaultNodeIcon}
          handleDragStart={handleDragStart}
          handleDrop={handleDrop}
          draggedItem={draggedItem}
          {...props}
        />
        <div
          className="w-full h-[48px]"
          onDrop={() => {
            handleDrop({ id: "", name: "parent_div" });
          }}
        ></div>
      </div>
    );
  },
);
TreeView.displayName = "TreeView";

type TreeItemProps = TreeProps & {
  selectedItems?: string[];
  handleSelectChange: HandleSelectChangeEvent;
  expandedItemIds: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultNodeIcon?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultLeafIcon?: any;
  handleDragStart?: (item: TreeDataItem) => void;
  handleDrop?: (item: TreeDataItem) => void;
  draggedItem: TreeDataItem | null;
};

const TreeItem = React.forwardRef<HTMLDivElement, TreeItemProps>(
  (
    {
      className,
      data,
      selectedItems,
      handleSelectChange,
      expandedItemIds,
      defaultNodeIcon,
      defaultLeafIcon,
      handleDragStart,
      handleDrop,
      draggedItem,
      ...props
    },
    ref,
  ) => {
    if (!(data instanceof Array)) {
      data = [data];
    }
    return (
      <div ref={ref} role="tree" className={className} {...props}>
        <ul>
          {data.map((item) => (
            <li key={item.id}>
              {item.children ? (
                <TreeNode
                  item={item}
                  selectedItems={selectedItems}
                  expandedItemIds={expandedItemIds}
                  handleSelectChange={handleSelectChange}
                  defaultNodeIcon={defaultNodeIcon}
                  defaultLeafIcon={defaultLeafIcon}
                  handleDragStart={handleDragStart}
                  handleDrop={handleDrop}
                  draggedItem={draggedItem}
                />
              ) : (
                <TreeLeaf
                  item={item}
                  selectedItems={selectedItems}
                  handleSelectChange={handleSelectChange}
                  defaultLeafIcon={defaultLeafIcon}
                  handleDragStart={handleDragStart}
                  handleDrop={handleDrop}
                  draggedItem={draggedItem}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  },
);
TreeItem.displayName = "TreeItem";

const TreeNode = ({
  item,
  handleSelectChange,
  expandedItemIds,
  selectedItems,
  defaultNodeIcon,
  defaultLeafIcon,
  handleDragStart,
  handleDrop,
  draggedItem,
}: {
  item: TreeDataItem;
  handleSelectChange: HandleSelectChangeEvent;
  expandedItemIds: string[];
  selectedItems?: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultNodeIcon?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultLeafIcon?: any;
  handleDragStart?: (item: TreeDataItem) => void;
  handleDrop?: (item: TreeDataItem) => void;
  draggedItem: TreeDataItem | null;
}) => {
  const [value, setValue] = React.useState(
    expandedItemIds.includes(item.id) ? [item.id] : [],
  );
  const [isDragOver, setIsDragOver] = React.useState(false);

  const onDragStart = (e: React.DragEvent) => {
    if (!item.draggable) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("text/plain", item.id);
    handleDragStart?.(item);
  };

  const onDragOver = (e: React.DragEvent) => {
    if (item.droppable !== false && draggedItem && draggedItem.id !== item.id) {
      e.preventDefault();
      setIsDragOver(true);
    }
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleDrop?.(item);
  };

  return (
    <AccordionPrimitive.Root
      type="multiple"
      value={value}
      onValueChange={(s) => setValue(s)}
    >
      <AccordionPrimitive.Item value={item.id}>
        <div
          className={cn(
            treeVariants(),
            selectedItems?.includes(item.id) ? selectedTreeVariants() : "",
            isDragOver && dragOverVariants(),
            "relative flex flex-1 w-full items-center py-2",
          )}
          draggable={!!item.draggable}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <AccordionTrigger disabled={item.disabled} />
          <div
            className="grid grid-cols-[auto_1fr_auto] gap-2 w-full text-left cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              handleSelectChange(e, item);
              item.onClick?.();
            }}
          >
            <TreeIcon
              item={item}
              isSelected={selectedItems?.includes(item.id)}
              isOpen={value.includes(item.id)}
              default={defaultNodeIcon}
            />
            <TreeName item={item} />

            {!item.disabled && !item.editing && (
              <TreeActions
                status={item.status}
                selected={selectedItems?.includes(item.id) ?? false}
              >
                {item.actions}
              </TreeActions>
            )}
            {item.disabled && !item.editing && (
              <div className="flex justify-end items-center gap-1 pointer-events-auto h-[16px]">
                <>{item.disabledActions}</>
              </div>
            )}
          </div>
        </div>
        <AccordionContent className="ml-4 pl-1 border-l">
          <TreeItem
            data={item.children ? item.children : item}
            selectedItems={selectedItems}
            handleSelectChange={handleSelectChange}
            expandedItemIds={expandedItemIds}
            defaultLeafIcon={defaultLeafIcon}
            defaultNodeIcon={defaultNodeIcon}
            handleDragStart={handleDragStart}
            handleDrop={handleDrop}
            draggedItem={draggedItem}
          />
        </AccordionContent>
      </AccordionPrimitive.Item>
    </AccordionPrimitive.Root>
  );
};

const TreeLeaf = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    item: TreeDataItem;
    selectedItems?: string[];
    handleSelectChange: HandleSelectChangeEvent;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    defaultLeafIcon?: any;
    handleDragStart?: (item: TreeDataItem) => void;
    handleDrop?: (item: TreeDataItem) => void;
    draggedItem: TreeDataItem | null;
  }
>(
  (
    {
      className,
      item,
      selectedItems,
      handleSelectChange,
      defaultLeafIcon,
      handleDragStart,
      handleDrop,
      draggedItem,
      ...props
    },
    ref,
  ) => {
    const [isDragOver, setIsDragOver] = React.useState(false);

    const onDragStart = (e: React.DragEvent) => {
      if (!item.draggable) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData("text/plain", item.id);
      handleDragStart?.(item);
    };

    const onDragOver = (e: React.DragEvent) => {
      if (
        item.droppable !== false &&
        draggedItem &&
        draggedItem.id !== item.id
      ) {
        e.preventDefault();
        setIsDragOver(true);
      }
    };

    const onDragLeave = () => {
      setIsDragOver(false);
    };

    const onDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      handleDrop?.(item);
    };

    return (
      <div
        ref={ref}
        className={cn(
          "relative !pl-[28px] grid grid-cols-[auto_1fr_auto] gap-2 text-left rounded-none items-center py-2 cursor-pointer before:right-1",
          treeVariants(),
          className,
          selectedItems?.includes(item.id) && selectedTreeVariants(),
          isDragOver && dragOverVariants(),
          {
            ["disabled:opacity-50 pointer-events-none cursor-default"]:
              item.disabled,
          },
          item.className,
        )}
        onClick={(e) => {
          if (item.disabled) {
            return;
          }
          handleSelectChange(e, item);
          item.onClick?.();
        }}
        draggable={!!item.draggable}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        {...props}
      >
        <TreeIcon
          item={item}
          isSelected={selectedItems?.includes(item.id)}
          default={defaultLeafIcon}
        />
        <TreeName item={item} />
        {!item.disabled && !item.editing && (
          <TreeActions
            status={item.status}
            selected={selectedItems?.includes(item.id) ?? false}
          >
            {item.actions}
          </TreeActions>
        )}
        {item.disabled && !item.editing && (
          <div className="flex justify-end items-center gap-1 pointer-events-auto h-[16px]">
            <>{item.disabledActions}</>
          </div>
        )}
      </div>
    );
  },
);
TreeLeaf.displayName = "TreeLeaf";

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  Omit<
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>,
    "children"
  >
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      aria-label="Expand or collapse"
      className={cn(
        "cursor-pointer flex items-center transition-all [&[data-state=open]>svg]:rotate-90",
        className,
      )}
      {...props}
    >
      <ChevronRight className="ml-1 h-3 w-3 shrink-0 stroke-[1.5] transition-transform duration-200 text-[#1a1a1a] mr-1" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      "overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
      className,
    )}
    {...props}
  >
    <div className="pb-1 pt-0">{children}</div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

const TreeIcon = ({
  item,
  isOpen,
  isSelected,
  default: defaultIcon,
}: {
  item: TreeDataItem;
  isOpen?: boolean;
  isSelected?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default?: any;
}) => {
  let Icon = defaultIcon;
  if (isSelected && item.selectedIcon) {
    Icon = item.selectedIcon;
  } else if (isOpen && item.openIcon) {
    Icon = item.openIcon;
  } else if (item.icon) {
    Icon = item.icon;
  }
  return Icon ? (
    <Icon className="h-4 w-4 shrink-0 stroke-[1.25] text-[#595959]" />
  ) : (
    <></>
  );
};

/** The name of a row: double-click it to rename, Enter saves, Escape or blur-with-no-change leaves it as it was. */
const TreeName = ({ item }: { item: TreeDataItem }) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [draft, setDraft] = React.useState(item.name);
  const done = React.useRef(false);

  React.useEffect(() => {
    if (item.editing) {
      done.current = false;
      setDraft(item.name);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.editing]);

  const commit = () => {
    if (done.current) return;
    done.current = true;
    const name = draft.trim();
    if (name && name !== item.name) {
      item.onRename?.(name);
    }
    item.onCancelEdit?.();
  };

  const cancel = () => {
    done.current = true;
    item.onCancelEdit?.();
  };

  if (item.editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        aria-label="Layer name"
        className="w-auto flex-1 min-w-0 h-[20px] -mx-1 px-1 text-[11px] font-normal bg-white outline-none ring-1 ring-inset ring-[#0d99ff] rounded-none"
        onChange={(e) => setDraft(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onKeyUp={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
          if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          }
        }}
        onBlur={commit}
      />
    );
  }

  return (
    <span
      className="w-auto flex-1 min-w-0 -mx-1 px-1 h-[20px] leading-[20px] text-[11px] font-normal truncate"
      onDoubleClick={
        item.onStartEdit && !item.disabled
          ? (e) => {
              e.stopPropagation();
              item.onStartEdit?.();
            }
          : undefined
      }
    >
      {item.name}
    </span>
  );
};

const TreeActions = ({
  children,
  status,
  selected = false,
}: {
  children: React.ReactNode;
  status: React.ReactNode;
  selected?: boolean;
}) => {
  return (
    <div className="relative min-h-[16px] mr-[6px]">
      <div
        data-slot="tree-actions"
        className={cn(
          "absolute top-1/2 -translate-y-1/2 right-0 z-[1] hidden group-hover:block group-focus-within:block",
          selected ? "bg-[#f2f2f2]" : "bg-[#f7f7f7]",
        )}
      >
        <div className="flex gap-1 justify-end items-center">{children}</div>
      </div>
      {status && (
        <div className="flex gap-1 justify-end items-center">{status}</div>
      )}
    </div>
  );
};

export { TreeView, type TreeDataItem };
