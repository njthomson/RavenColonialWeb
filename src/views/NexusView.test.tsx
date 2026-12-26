import { fireEvent, render, screen } from '@testing-library/react';
import * as api from '../api';
import { Nexus, NexusType } from '../api/nexus';
import { NexusView } from './NexusView';

// jest cannot load this library: its CommonJS build requires ES modules from @fluentui/react/lib
jest.mock('@fluentui/react-charting', () => ({ StackedBarChart: () => null }));

// 2 carriers linked to a system that needs 100 steel: the 1st has enough, so nothing is taken from the 2nd
const nexus: Nexus = {
  id: 'n1',
  name: 'Test nexus',
  open: true,
  owner: 'owner',
  cmdrs: [],
  hubs: [],
  fcs: [
    { marketId: 1, name: 'AAA-111', displayName: 'First', cargo: { steel: 150 }, access: 'all', notorious: false },
    { marketId: 2, name: 'BBB-222', displayName: 'Second', cargo: { steel: 50 }, access: 'all', notorious: false },
  ],
  systems: [
    { id64: 10, name: 'Test system', pos: [0, 0, 0], type: NexusType.bridge, total: 100, progress: 0, needs: { steel: 100 }, fcs: [1, 2], builds: [], buildTypes: { plutus: 1 } },
  ],
};

beforeEach(() => {
  (window as any).ClipboardItem = class { }; // missing in jsdom
  jest.spyOn(api.nexus, 'get').mockResolvedValue(nexus);
});

// findByRole takes seconds in this view and can hit the jest timeout. The tag check skips the icon with the same title in the carrier list.
const clickCarrier = async (title: string) => {
  const matches = await screen.findAllByTitle(title);
  fireEvent.click(matches.find(e => e.tagName === 'BUTTON')!);
};

it('shows the cargo applied from a carrier', async () => {
  render(<NexusView id='n1' />);
  await clickCarrier('First (AAA-111)');

  expect(await screen.findByTitle('Steel: 100 of 150')).toBeInTheDocument();
  expect(screen.queryByText('None', { selector: '.tableCargoFC *' })).not.toBeInTheDocument();
});

it('shows "None" for a carrier with no cargo applied', async () => {
  render(<NexusView id='n1' />);
  await clickCarrier('Second (BBB-222)');

  expect(await screen.findByText('None', { selector: '.tableCargoFC *' })).toBeInTheDocument();
});
