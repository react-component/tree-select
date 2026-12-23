import { render } from '@testing-library/react';
import React from 'react';
import TreeSelect from '../src';
import { expectOpen, search, triggerOpen } from './util';

const mockScrollTo = jest.fn();

// Mock `useScrollTo` from `@rc-component/virtual-list/lib/hooks/useScrollTo`
jest.mock('@rc-component/virtual-list/lib/hooks/useScrollTo', () => {
  return () => mockScrollTo;
});

describe('TreeSelect.scrollTo', () => {
  const treeData = [
    { key: '0', value: '0', title: 'label0' },
    { key: '1', value: '1', title: 'label1' },
    { key: '2', value: '2', title: 'label2' },
  ];

  beforeEach(() => {
    mockScrollTo.mockReset();
  });

  it('forwards scrollTo to the tree list with the same argument', () => {
    const ref = React.createRef<any>();
    const { container } = render(<TreeSelect ref={ref} treeData={treeData} />);
    triggerOpen(container);
    expectOpen(container, true);

    ref.current.scrollTo({ key: '1' });
    expect(mockScrollTo).toHaveBeenCalledWith({ key: '1' });

    ref.current.scrollTo(100);
    expect(mockScrollTo).toHaveBeenCalledWith(100);
  });

  it('should not throw when treeData is empty', () => {
    const ref = React.createRef<any>();
    const { container } = render(<TreeSelect ref={ref} treeData={[]} />);
    triggerOpen(container);
    expectOpen(container, true);

    // The handle must always expose a callable `scrollTo`
    expect(typeof ref.current.scrollTo).toBe('function');

    expect(() => ref.current.scrollTo()).not.toThrow();
    expect(() => ref.current.scrollTo(100)).not.toThrow();
    expect(() => ref.current.scrollTo({ key: 'x' })).not.toThrow();

    // Tree is not rendered, nothing should be forwarded
    expect(mockScrollTo).not.toHaveBeenCalled();
  });

  it('should not throw when search filter matches no node', () => {
    const ref = React.createRef<any>();
    const { container } = render(<TreeSelect ref={ref} treeData={treeData} showSearch />);
    triggerOpen(container);
    search(container, 'no-match-node');

    // Clear calls recorded during open / search
    mockScrollTo.mockClear();

    expect(() => ref.current.scrollTo()).not.toThrow();
    expect(() => ref.current.scrollTo(100)).not.toThrow();
    expect(() => ref.current.scrollTo({ key: 'x' })).not.toThrow();

    // Tree is not rendered, nothing should be forwarded
    expect(mockScrollTo).not.toHaveBeenCalled();
  });
});
