/* eslint-disable no-undef, react/no-multi-comp, max-classes-per-file */
import { fireEvent, render } from '@testing-library/react';
import React from 'react';
import TreeSelect, { SHOW_ALL, SHOW_PARENT, TreeNode } from '../src';
import {
  clearAll,
  clearSelection,
  getSelectionText,
  getSelections,
  search,
  selectNode,
  triggerOpen,
} from './util';

describe('TreeSelect.checkable', () => {
  it('allow clear when controlled', () => {
    const treeData = [
      {
        key: '0',
        value: '0',
        title: 'label0',
        children: [
          {
            key: '1',
            value: '1',
            title: 'label1',
          },
        ],
      },
    ];
    class App extends React.Component {
      state = {
        value: [],
      };

      handleChange = value => {
        this.setState({ value });
      };

      render() {
        const { value } = this.state;
        return (
          <TreeSelect
            treeData={treeData}
            treeCheckable
            allowClear
            showCheckedStrategy={SHOW_PARENT}
            value={value}
            onChange={this.handleChange}
          />
        );
      }
    }
    const { container } = render(<App />);
    triggerOpen(container);
    selectNode();
    clearSelection(container);
    expect(getSelections(container)).toHaveLength(0);
  });

  // https://github.com/ant-design/ant-design/issues/6731
  it('clear all should clear cache at the same time', () => {
    const treeData = [
      {
        title: 'Node1',
        value: '0-0',
        key: '0-0',
        children: [
          {
            title: 'Child Node1',
            value: '0-0-0',
            key: '0-0-0',
          },
        ],
      },
      {
        title: 'Node2',
        value: '0-1',
        key: '0-1',
        children: [
          {
            title: 'Child Node3',
            value: '0-1-0',
            key: '0-1-0',
          },
          {
            title: 'Child Node4',
            value: '0-1-1',
            key: '0-1-1',
          },
          {
            title: 'Child Node5',
            value: '0-1-2',
            key: '0-1-2',
          },
        ],
      },
    ];

    class App extends React.Component {
      state = {
        value: ['0-0-0'],
        disabled: false,
      };

      handleChange = value => {
        this.setState({ value });
      };

      switch = checked => {
        this.setState({ disabled: checked });
      };

      render() {
        const { value, disabled } = this.state;
        return (
          <div>
            <TreeSelect
              treeData={treeData}
              treeCheckable
              allowClear
              multiple
              showCheckedStrategy={SHOW_PARENT}
              treeDefaultExpandAll
              value={value}
              onChange={this.handleChange}
              disabled={disabled}
            />
            <input type="checkbox" onChange={e => this.switch(e.target.checked)} id="checkbox" />
            禁用
          </div>
        );
      }
    }
    const { container } = render(<App />);
    expect(getSelections(container)).toHaveLength(1);

    triggerOpen(container);
    selectNode(2);
    expect(getSelections(container)).toHaveLength(2);

    // Clear all
    clearAll(container);
    expect(getSelections(container)).toHaveLength(0);

    // disabled - legacy, just keep it though it's meaningless anymore
    fireEvent.change(container.querySelector('#checkbox')!, { target: { checked: true } });
    expect(getSelections(container)).toHaveLength(0);
  });

  // Fix https://github.com/ant-design/ant-design/issues/7312#issuecomment-324865971
  it('should be checkable when treeCheckStrictly is true', () => {
    const treeData = [
      { title: '1-1', value: '1-1', children: [] },
      { title: '1-2', value: '1-2', children: [] },
      {
        title: '1-3',
        value: '1-3',
        children: [
          { title: '2-1', value: '2-1', children: [] },
          { title: '2-2', value: '2-2', children: [] },
        ],
      },
    ];
    const handleChange = jest.fn();
    const { container } = render(
      <TreeSelect
        treeData={treeData}
        treeCheckable
        treeCheckStrictly
        treeDefaultExpandAll
        multiple
        onChange={handleChange}
      />,
    );

    triggerOpen(container);
    selectNode();
    expect(handleChange).toHaveBeenCalled();
    expect(getSelections(container)).toHaveLength(1);
    expect(getSelectionText(container, 0)).toEqual('1-1');
  });

  // Fix https://github.com/ant-design/ant-design/issues/8581
  it('Label should be click when treeCheckable is true', () => {
    const treeData = [
      { title: '1-1', value: '1-1', children: [] },
      { title: '1-2', value: '1-2', children: [] },
      {
        title: '1-3',
        value: '1-3',
        children: [
          { title: '2-1', value: '2-1', children: [] },
          { title: '2-2', value: '2-2', children: [] },
        ],
      },
    ];
    const handleChange = jest.fn();
    const { container } = render(
      <TreeSelect
        treeData={treeData}
        treeCheckable
        treeCheckStrictly
        treeDefaultExpandAll
        multiple
        onChange={handleChange}
      />,
    );

    triggerOpen(container);
    selectNode();
    expect(handleChange).toHaveBeenCalled();
    expect(getSelections(container)).toHaveLength(1);
    expect(getSelectionText(container, 0)).toBe('1-1');

    selectNode(0);
    expect(getSelections(container)).toHaveLength(0);
  });

  it('clear selected value and input value', () => {
    jest.useFakeTimers();

    const treeData = [
      {
        key: '0',
        value: '0',
        title: 'label0',
      },
    ];

    const { container } = render(
      <TreeSelect
        treeData={treeData}
        treeCheckable
        treeDefaultExpandAll
        allowClear
        showCheckedStrategy={SHOW_PARENT}
      />,
    );

    triggerOpen(container);
    selectNode(0);
    search(container, 'foo');

    // Clear all using click (same as wrapper.clearAll())
    const clearButton = container.querySelector('.rc-tree-select-clear')!;
    fireEvent.click(clearButton);

    // Check that no items are selected
    expect(container.querySelectorAll('.rc-tree-select-selection-item')).toHaveLength(0);

    // Check that input value is cleared
    const input = container.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('');

    jest.useRealTimers();
  });

  describe('uncheck', () => {
    const createSelect = (props?: any) =>
      render(
        <div>
          <TreeSelect
            defaultValue={['0']}
            showCheckedStrategy={SHOW_ALL}
            treeCheckable
            treeDefaultExpandAll
            open
            {...props}
          >
            <TreeNode title="0" value="0">
              <TreeNode title="0-0" value="0-0">
                <TreeNode title="0-0-0" value="0-0-0" />
              </TreeNode>
            </TreeNode>
          </TreeSelect>
        </div>,
      );
    describe('remove by selector', () => {
      it('not treeCheckStrictly', () => {
        const { container } = createSelect();
        expect(container.firstChild).toMatchSnapshot();
        clearSelection(container, 1);
        expect(container.firstChild).toMatchSnapshot();
      });

      it('treeCheckStrictly', () => {
        const val = value => ({ label: value, value });
        const onChange = jest.fn();
        const { container } = createSelect({
          treeCheckStrictly: true,
          defaultValue: [val('0'), val('0-0'), val('0-0-0')],
          onChange,
        });
        clearSelection(container, 1);
        expect(onChange).toHaveBeenCalledWith(
          [
            { label: '0', value: '0' },
            { label: '0-0-0', value: '0-0-0' },
          ],
          null,
          expect.anything(),
        );

        const getProps = index => {
          const node = onChange.mock.calls[0][2].allCheckedNodes[index];
          return {
            title: node.props.title,
            value: node.props.value,
          };
        };
        expect(getProps(0)).toEqual({ title: '0', value: '0' });
        expect(getProps(1)).toEqual({ title: '0-0-0', value: '0-0-0' });
      });
    });

    it('remove by tree check', () => {
      const { container } = createSelect({ searchValue: '0' });
      expect(container.firstChild).toMatchSnapshot();

      selectNode(1);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('check in filter', () => {
      jest.useFakeTimers();

      const treeData = [
        {
          key: 'P001',
          title: 'P001',
          value: 'P001',
          children: [
            {
              key: '0020',
              title: '0020',
              value: '0020',
              children: [{ key: '9459', title: '9459', value: '9459' }],
            },
          ],
        },
        {
          key: 'P002',
          title: 'P002',
          value: 'P002',
          children: [
            {
              key: '0021',
              title: '0021',
              value: '0021',
              children: [{ key: '9458', title: '9458', value: '9458' }],
            },
          ],
        },
      ];

      const { container } = render(<TreeSelect treeCheckable treeData={treeData} open />);

      // Search for '58' and select the found node
      search(container, '58');
      selectNode(2);
      expect(container.querySelectorAll('.rc-tree-select-selection-item')).toHaveLength(1);

      // Search for '59' and select another node
      search(container, '59');
      selectNode(2);
      expect(container.querySelectorAll('.rc-tree-select-selection-item')).toHaveLength(2);

      jest.useRealTimers();
    });
  });

  // https://github.com/ant-design/ant-design/issues/11561
  it('remove in filtered tree', () => {
    const onChange = jest.fn();

    const treeData = [
      {
        title: 'Node1',
        value: '0-0',
        key: '0-0',
        children: [
          {
            title: 'Child Node1',
            value: '0-0-0',
            key: '0-0-0',
          },
        ],
      },
      {
        title: 'Node2',
        value: '0-1',
        key: '0-1',
        children: [
          {
            title: 'Child Node3',
            value: '0-1-0',
            key: '0-1-0',
          },
          {
            title: 'Child Node4',
            value: '0-1-1',
            key: '0-1-1',
          },
          {
            title: 'Child Node5',
            value: '0-1-2',
            key: '0-1-2',
          },
        ],
      },
    ];

    const { container } = render(
      <TreeSelect
        treeCheckable
        treeData={treeData}
        onChange={onChange}
        showCheckedStrategy={SHOW_PARENT}
        defaultValue={['0-0', '0-1-0', '0-1-2']}
        open
      />,
    );

    search(container, '0-0');
    selectNode(0);
    expect(onChange).toHaveBeenCalledWith(['0-1-0', '0-1-2'], expect.anything(), expect.anything());
  });

  // https://github.com/ant-design/ant-design/issues/13328
  describe('update half checked status', () => {
    const treeData = [
      {
        value: '0-0',
        key: '0-0',
        children: [
          {
            value: '0-0-0',
            key: '0-0-0',
          },
          {
            value: '0-0-1',
            key: '0-0-1',
          },
        ],
      },
    ];

    it('uncontrolled', () => {
      const onChange = jest.fn();

      const { container } = render(
        <TreeSelect
          treeCheckable
          treeData={treeData}
          open
          autoClearSearchValue={false}
          onChange={onChange}
        />,
      );

      search(container, '0-0-1');
      selectNode(1);
      expect(onChange).toHaveBeenCalledWith(['0-0-1'], expect.anything(), expect.anything());

      expect(
        container
          .querySelectorAll('.rc-tree-select-tree-checkbox')[0]
          .classList.contains('rc-tree-select-tree-checkbox-indeterminate'),
      ).toBeTruthy();
    });

    it('controlled', () => {
      const onChange = jest.fn();

      class Test extends React.Component {
        state = {
          value: [],
        };

        onChange = value => {
          this.setState({ value });
          expect(value).toEqual(['0-0-1']);
          onChange();
        };

        render() {
          const { value } = this.state;
          return (
            <TreeSelect
              value={value}
              onChange={this.onChange}
              treeCheckable
              treeData={treeData}
              open
              autoClearSearchValue={false}
            />
          );
        }
      }

      const { container } = render(<Test />);

      search(container, '0-0-1');
      selectNode(1);
      expect(onChange).toHaveBeenCalled();

      expect(
        container
          .querySelectorAll('.rc-tree-select-tree-checkbox')[0]
          .classList.contains('rc-tree-select-tree-checkbox-indeterminate'),
      ).toBe(true);
    });
  });

  describe('labelInValue', () => {
    it('basic', () => {
      const { container } = render(
        <TreeSelect
          treeCheckable
          showCheckedStrategy="SHOW_PARENT"
          labelInValue
          value={[{ value: '0-0' }]}
        >
          <TreeNode key="0-0" value="0-0" title="0-0">
            <TreeNode key="0-0-0" value="0-0-0" title="0-0-0" />
          </TreeNode>
        </TreeSelect>,
      );

      expect(getSelectionText(container, 0)).toEqual('0-0');
    });

    // https://github.com/ant-design/ant-design/issues/38126
    it('keep label when not in options', () => {
      const onChange = jest.fn();

      const { container } = render(
        <TreeSelect
          multiple
          labelInValue
          value={[{ label: 'Bamboo', value: 'bamboo' }]}
          open
          onChange={onChange}
          treeData={[
            {
              label: 'Light',
              value: 'light',
            },
          ]}
        />,
      );

      fireEvent.click(container.querySelector('.rc-tree-select-tree-title'));
      expect(onChange).toHaveBeenCalledWith(
        [
          expect.objectContaining({
            label: 'Bamboo',
            value: 'bamboo',
          }),
          expect.objectContaining({
            label: 'Light',
            value: 'light',
          }),
        ],
        null,
        expect.anything(),
      );
    });
  });

  it('extra.allCheckedNodes', () => {
    const onChange = jest.fn();

    const { container } = render(
      <TreeSelect open multiple treeCheckable onChange={onChange}>
        <TreeNode key="0-0" value="0-0" title="0-0" />
      </TreeSelect>,
    );

    // Just click
    selectNode();
    expect(onChange.mock.calls[0][2].allCheckedNodes).toEqual([
      expect.objectContaining({
        pos: '0-0',
      }),
    ]);

    clearSelection(container, 0);
    onChange.mockReset();

    // By search
    search(container, '0');
    selectNode();
    expect(onChange.mock.calls[0][2].allCheckedNodes).toEqual([
      expect.objectContaining({
        pos: '0-0',
      }),
    ]);
  });

  // https://github.com/ant-design/ant-design/issues/13365
  it('treeCheckStrictly not miss value', () => {
    const treeData = [
      {
        title: 'Node1',
        value: '0-0',
        key: '0-0',
        children: [
          {
            title: 'Child Node1',
            value: '0-0-0',
            key: '0-0-0',
          },
        ],
      },
      {
        title: 'Node2',
        value: '0-1',
        key: '0-1',
        children: [
          {
            title: 'Child Node3',
            value: '0-1-0',
            key: '0-1-0',
          },
          {
            title: 'Child Node4',
            value: '0-1-1',
            key: '0-1-1',
          },
          {
            title: 'Child Node5',
            value: '0-1-2',
            key: '0-1-2',
          },
        ],
      },
    ];

    const onChange = jest.fn();

    const { container } = render(
      <TreeSelect
        open
        defaultValue={[{ value: '0-1' }]}
        treeData={treeData}
        style={{ width: 300 }}
        treeCheckable
        treeCheckStrictly
        onChange={onChange}
      />,
    );

    search(container, '0-0-0');
    selectNode(1);

    expect(onChange.mock.calls[0][0]).toEqual([
      { label: 'Node2', value: '0-1' },
      { label: 'Child Node1', value: '0-0-0' },
    ]);
  });

  it('can not remove when checked node is disabled', () => {
    const treeData = [
      {
        title: 'Node1',
        value: '0-0',
        key: '0-0',
        disabled: true,
      },
    ];

    const { container } = render(
      <TreeSelect defaultValue={['0-0']} treeData={treeData} treeCheckable />,
    );

    expect(container.querySelectorAll('.rc-tree-select-selection-item').length).toBeTruthy();
    expect(container.querySelectorAll('.rc-tree-select-selection-item-remove').length).toBeFalsy();
  });

  it('treeCheckStrictly can set halfChecked', () => {
    const onChange = jest.fn();
    const { container } = render(
      <TreeSelect
        treeCheckStrictly
        treeCheckable
        value={[{ value: 'half', halfChecked: true }]}
        open
        onChange={onChange}
        treeData={[
          { value: 'half', title: 'Half Check' },
          { value: 'full', title: 'Full Check' },
        ]}
      />,
    );

    function getTreeNode(index) {
      const treeNodes = container.querySelectorAll('.rc-tree-select-tree-treenode');
      const visibleNodes = Array.from(treeNodes).filter(node => !node.hasAttribute('aria-hidden'));
      return visibleNodes[index];
    }

    expect(
      getTreeNode(0).classList.contains('rc-tree-select-tree-treenode-checkbox-indeterminate'),
    ).toBeTruthy();
    expect(
      getTreeNode(1).classList.contains('rc-tree-select-tree-treenode-checkbox-indeterminate'),
    ).toBeFalsy();

    selectNode(1);
    expect(onChange).toHaveBeenCalledWith(
      [
        {
          label: 'Full Check',
          value: 'full',
        },
        {
          value: 'half',
          label: 'Half Check',
          halfChecked: true,
        },
      ],
      null,
      expect.anything(),
    );
  });

  it('disableCheckbox', () => {
    const onChange = jest.fn();
    render(
      <TreeSelect
        treeCheckable
        treeDefaultExpandAll
        showCheckedStrategy="SHOW_ALL"
        open
        onChange={onChange}
        treeData={[
          {
            value: 'parent',
            title: 'Parent',
            children: [
              { value: 'sub1', title: 'Sub 1' },
              { value: 'sub2', title: 'Sub 2', disableCheckbox: true },
              { value: 'sub3', title: 'Sub 3', disabled: true },
            ],
          },
        ]}
      />,
    );

    selectNode(0);
    expect(onChange).toHaveBeenCalledWith(['parent', 'sub1'], expect.anything(), expect.anything());

    onChange.mockReset();
    selectNode(2);
    selectNode(3);
    expect(onChange).not.toHaveBeenCalled();

    selectNode(1);
    expect(onChange).toHaveBeenCalledWith([], expect.anything(), expect.anything());
  });

  it('disabled option should keep check', () => {
    render(
      <TreeSelect
        open
        treeCheckable
        showCheckedStrategy={TreeSelect.SHOW_PARENT}
        value={['child']}
        treeDefaultExpandAll
        treeData={[
          {
            label: 'parent',
            value: 'parent',
            disabled: true,
            children: [
              {
                label: 'child',
                value: 'child',
                disabled: true,
              },
            ],
          },
        ]}
      />,
    );

    expect(document.querySelector('.rc-tree-select-tree-treenode-checkbox-checked')).toBeTruthy();
  });

  it('should keep disabled child selected when checking its parent', () => {
    const treeData = [
      {
        title: 'Node1',
        value: '0-0',
        key: '0-0',
        children: [
          {
            title: 'Child Node1',
            value: '0-0-0',
            key: '0-0-0',
          },
        ],
      },
      {
        title: 'Node2',
        value: '0-1',
        key: '0-1',
        children: [
          {
            title: 'Child Node3',
            value: '0-1-0',
            key: '0-1-0',
            disabled: true,
          },
          {
            title: 'Child Node4',
            value: '0-1-1',
            key: '0-1-1',
          },
          {
            title: 'Child Node5',
            value: '0-1-2',
            key: '0-1-2',
          },
        ],
      },
    ];

    const App = () => {
      const [value, setValue] = React.useState(['0-1-0']);

      return (
        <TreeSelect
          open
          treeCheckable
          treeDefaultExpandAll
          showCheckedStrategy={SHOW_PARENT}
          value={value}
          onChange={setValue}
          treeData={treeData}
        />
      );
    };

    const { container } = render(<App />);

    selectNode(2);

    expect(getSelections(container)).toHaveLength(2);
    expect([getSelectionText(container, 0), getSelectionText(container, 1)]).toEqual(
      expect.arrayContaining(['Node2', 'Child Node3']),
    );
  });

  // https://github.com/ant-design/ant-design/issues/32184
  it('should pass correct keys', () => {
    const { rerender } = render(
      <TreeSelect
        open
        treeCheckable
        showCheckedStrategy={TreeSelect.SHOW_PARENT}
        value={['parent']}
        treeData={[
          {
            label: 'parent',
            value: 'parent',
          },
        ]}
      />,
    );

    expect(
      document.querySelectorAll('.rc-tree-select-tree-treenode-checkbox-checked'),
    ).toHaveLength(1);

    rerender(
      <TreeSelect
        open
        treeCheckable
        showCheckedStrategy={TreeSelect.SHOW_PARENT}
        value={['parent']}
        treeData={[
          {
            label: 'parent',
            value: 'parent',
            children: [
              {
                label: 'child',
                value: 'child',
              },
            ],
          },
        ]}
      />,
    );

    fireEvent.click(document.querySelector('.rc-tree-select-tree-switcher_close')!);

    expect(
      document.querySelectorAll('.rc-tree-select-tree-treenode-checkbox-checked'),
    ).toHaveLength(2);
  });

  it('customize checkable node', () => {
    render(
      <TreeSelect
        open
        treeCheckable={<span className="little" />}
        treeData={[
          {
            label: 'parent',
            value: 'parent',
          },
        ]}
      />,
    );

    expect(document.querySelector('.little')).toBeTruthy();
  });

  // https://github.com/ant-design/ant-design/issues/50009
  describe('keeps the order of values which are not in the tree', () => {
    const getContents = (container: HTMLElement) =>
      Array.from(container.querySelectorAll('.rc-tree-select-selection-item-content')).map(
        item => item.textContent,
      );

    const treeData = [
      { title: 'node1', value: '1' },
      { title: 'node2', value: '2' },
    ];
    const loadedTreeData = [
      { title: 'node1', value: '1', children: [{ title: 'child4', value: '4' }] },
      { title: 'node2', value: '2' },
    ];

    it.each([
      ['treeCheckable', { treeCheckable: true }],
      ['treeCheckStrictly', { treeCheckable: true, treeCheckStrictly: true }],
      ['multiple', { multiple: true }],
    ])('when nodes are loaded later: %s', (_, props) => {
      const { container, rerender } = render(
        <TreeSelect
          {...props}
          showCheckedStrategy={SHOW_ALL}
          value={['4', '5']}
          treeData={treeData}
        />,
      );
      expect(getContents(container)).toEqual(['4', '5']);

      rerender(
        <TreeSelect
          {...props}
          showCheckedStrategy={SHOW_ALL}
          value={['4', '5']}
          treeData={loadedTreeData}
        />,
      );
      expect(getContents(container).slice(0, 2)).toEqual(['child4', '5']);
    });

    it('when checking and unchecking nodes', () => {
      const onChange = jest.fn();
      const { container } = render(
        <TreeSelect
          open
          treeCheckable
          defaultValue={['1', 'missing']}
          treeData={treeData}
          onChange={onChange}
        />,
      );

      selectNode(1);
      expect(onChange.mock.calls[0][0]).toEqual(['1', 'missing', '2']);
      expect(getContents(container)).toEqual(['node1', 'missing', 'node2']);

      selectNode(1);
      expect(onChange.mock.calls[1][0]).toEqual(['1', 'missing']);
    });
  });
});
