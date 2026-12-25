import * as React from 'react';
import { conductCheck } from '@rc-component/tree';
import type { LabeledValueType, SafeKey, Key } from '../interface';
import type { DataEntity } from './useDataEntities';

const useCheckedKeys = (
  rawLabeledValues: LabeledValueType[],
  rawHalfCheckedValues: LabeledValueType[],
  treeConduction: boolean,
  keyEntities: Record<SafeKey, DataEntity>,
) => {
  return React.useMemo(() => {
    const extractValues = (values: LabeledValueType[]): Key[] => values.map(({ value }) => value);

    const checkedKeys = extractValues(rawLabeledValues);
    const halfCheckedKeys = extractValues(rawHalfCheckedValues);

    let finalCheckedKeys = checkedKeys;
    let finalHalfCheckedKeys = halfCheckedKeys;

    if (treeConduction) {
      const conductResult = conductCheck(checkedKeys, true, keyEntities);
      finalCheckedKeys = conductResult.checkedKeys;
      finalHalfCheckedKeys = conductResult.halfCheckedKeys;
    }

    // Conduction drops the values which are not in the tree, so start from the origin values.
    // This also keeps the order when their nodes are loaded later.
    return [Array.from(new Set([...checkedKeys, ...finalCheckedKeys])), finalHalfCheckedKeys];
  }, [rawLabeledValues, rawHalfCheckedValues, treeConduction, keyEntities]);
};

export default useCheckedKeys;
