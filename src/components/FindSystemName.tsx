import * as api from '../api';
import { ComboBox, IComboBox, IComboBoxOption, IconButton, Label, Stack } from '@fluentui/react';
import { Component, createRef } from 'react';
import { appTheme } from '../theme';

interface FindSystemNameProps {
  onMatch: (systemName: string | undefined) => void;
  text?: string;
  errorMsg?: string;
  match?: boolean;
  noLabel?: boolean;
}

interface FindSystemNameState {
  matches?: IComboBoxOption[];
  searchText?: string;
  errorMsg?: string;
  searching: boolean;
}

export class FindSystemName extends Component<FindSystemNameProps, FindSystemNameState> {
  private comboFind = createRef<IComboBox>();
  private comboFindPendingTypeCount = 0;

  constructor(props: FindSystemNameProps) {
    super(props);
    this.state = {
      searchText: props.text ?? '',
      matches: undefined,
      errorMsg: props.errorMsg,
      searching: false,
    };
  }

  componentDidUpdate(prevProps: Readonly<FindSystemNameProps>, prevState: Readonly<FindSystemNameState>, snapshot?: any): void {
    if (this.props.text && prevProps.text !== this.props.text && this.props.text !== this.state.searchText) {
      this.setState({ searchText: this.props.text });
    }

    if (this.props.errorMsg && this.props.errorMsg !== this.state.errorMsg) {
      this.setState({ errorMsg: this.props.errorMsg });
    }
  }

  render() {
    const { searchText, matches, errorMsg, searching } = this.state;

    return <>
      {!this.props.noLabel && <Label>System name:</Label>}

      <Stack horizontal>
        <ComboBox
          id='find-system'
          placeholder='Enter a system name'
          autoFocus
          text={searchText}
          componentRef={this.comboFind}
          openOnKeyboardFocus
          errorMessage={errorMsg}
          styles={{
            root: { maxWidth: 300 },
            callout: {
              border: '1px solid ' + appTheme.palette.themePrimary,
              display: errorMsg ? 'none' : 'flex',
            },
          }}
          allowFreeform
          autoComplete='off'
          options={matches ?? []}
          onInputValueChange={this.onType}
          onRenderUpperContent={() => {
            // console.log(`upper: (${this.comboFindPendingTypeCount}) / ${this.state.searchText} / ${matches?.length}`);
            if (this.state.searching) {
              return <div style={{ color: appTheme.palette.themePrimary }}>Searching ...</div>;
            } else if (searchText && searchText.length > 2 && !!matches) {
              return null;
            } else {
              return <div style={{ color: appTheme.palette.themePrimary }}>Type 3 characters to begin search</div>;
            }
          }}
          onChange={(_, o, i, v) => {
            const systemName = o?.key.toString();
            if (!!systemName) {
              this.setState({
                errorMsg: undefined,
                searchText: systemName,
              });
              this.props.onMatch(systemName);
            } else {
              const hasText = !!(v ?? this.state.searchText)?.trim();
              this.setState({
                errorMsg: hasText ? 'No matches found' : undefined
              });
              this.props.onMatch(hasText ? undefined : '');
            }
          }}
          onKeyUp={(ev) => {
            if (ev.key === 'Enter' && this.state.matches?.length === 1) {
              const systemName = this.state.matches[0].text;
              this.setState({ errorMsg: undefined, searchText: systemName });
              this.props.onMatch(systemName);
            }
            if (ev.key === 'Escape') {
              this.setState({ errorMsg: undefined, searchText: '', searching: false });
              this.props.onMatch('');
            }
          }}
        />

        <IconButton
          iconProps={{ iconName: 'Search' }}
          disabled={searching}
          onClick={() => this.onFind(this.state.searchText)} />
      </Stack>
    </>;
  }

  onType = async (txt: string) => {
    txt = decodeURIComponent(txt).trim();
    this.props.onMatch(txt ? undefined : '');
    this.setState({
      errorMsg: undefined,
      searchText: txt,
      searching: txt.length > 2
    });

    // wait a bit for more typing, only proceed if no other typing happened since
    this.comboFindPendingTypeCount++;
    // console.log(`pre: (${this.comboFindPendingTypeCount}) ${txt} / ${this.state.searchText}`);
    await new Promise(resolve => setTimeout(resolve, 1000)); // wait a whole second
    this.comboFindPendingTypeCount--;
    // console.log(`post: (${this.comboFindPendingTypeCount}) ${txt}/ ${this.state.searchText}`);

    // exit early - still typing
    if (this.comboFindPendingTypeCount > 0) { return; }

    if (txt.length > 2) {
      // do the search
      await this.onFind(txt);
    } else {
      this.setState({
        errorMsg: undefined,
        matches: [],
      });
      if (txt.length === 0) {
        this.comboFind.current?.dismissMenu();
      } else if (txt.length < 3) {
        this.comboFind.current?.focus(true, true);
      }
    }
  };

  onFind = async (txt: string | undefined) => {
    // console.log(`onFind: ${txt}/ ${this.state.searchText}`);
    txt = txt?.trim();
    if (!txt) {
      this.comboFind.current?.focus(true, true);
      return;
    }
    if (txt.length < 3 || txt !== this.state.searchText?.trim()) return;
    const exact = this.state.matches?.find(m => m.text.toLowerCase() === txt!.toLowerCase())?.text;
    if (exact) {
      // we have an exact match - do not search again?
      this.setState({ errorMsg: undefined, searching: false, searchText: exact });
      this.props.onMatch(exact);
      return;
    }

    // query system names
    this.setState({ matches: [], searching: true });

    // last resort: proxy through our own server to Spansh
    const searchSpansh = () => {
      return api.systemV2.findSystemNames(txt!)
        .then(names => {
          return names.slice(0, 15).map(name => ({
            key: name,
            text: name,
          }));
        })
        .catch((err: any) => {
          console.error(`findSystemNames (Spansh) failed: ${err.stack}`);
          return undefined;
        });
    };

    const searchArdent = () => {
      return api.ardent.findSystem(txt)
        .then(hits => {
          if (!hits?.length) { return searchSpansh(); }
          return hits.slice(0, 15).map(m => ({
            key: m.systemName, //m.systemAddress.toString(),
            text: m.systemName,
          }));
        })
        .catch((err: any) => {
          console.warn(`findSystems (Ardent) failed: ${err.stack}`);
          return searchSpansh();
        });
    };

    const matches = txt?.toLowerCase().includes('2mass')
      ? await searchArdent()
      : await api.edsm.findSystems(txt)
        .then(hits => {
          if (!hits?.length) { return searchArdent(); }
          return hits.map(m => ({
            key: m.value,
            text: m.value,
          }));
        })
        .catch((err: any) => {
          console.warn(`findSystems (EDSM) failed: ${err.stack}`);
          return searchArdent();
        });

    if (txt !== this.state.searchText?.trim()) return;

    const errMsg = matches === undefined
      ? 'Search failed'
      : matches.length === 0 ? 'No matches found' : undefined;
    this.setState({
      errorMsg: errMsg,
      searching: false,
      matches: matches ?? [],
    });

    this.comboFind.current?.focus(true);
  }
}

