import React from 'react'
import { render } from '@testing-library/react'
import * as Bolio from '..'
import type { AnyElement } from '../utils/types'

const {
  ActionBar,
  Affix,
  Alert,
  AlphaSlider,
  AngleSlider,
  ApprovalCard,
  AspectRatio,
  BolioUIProvider,
  Autocomplete,
  Avatar,
  Badge,
  BarsList,
  BulletChart,
  ChatAttachment,
  ChatConversation,
  ChatListView,
  ChatMessage,
  ChatSource,
  ChatTool,
  ColorArea,
  ColorSwatchPicker,
  CompareSlider,
  DataGrid,
  EmojiReactionButton,
  Field,
  FileButton,
  HueSlider,
  JsonInput,
  Kanban,
  MaskInput,
  MatrixChart,
  Menubar,
  NativeSelect,
  Navbar,
  NavigationMenu,
  PromptInput,
  PromptSuggestion,
  QRCode,
  RangeSlider,
  Reasoning,
  RichTextEditor,
  ScrollShadow,
  Sidebar,
  SunburstChart,
  TableOfContents,
  Terminal,
  TextShimmer,
  ThemeIcon,
  ToggleGroup,
  TrendChip,
  WaffleChart,
  GaugeChart,
  Heatmap,
  Sparkline,
  Breadcrumbs,
  Burger,
  Button,
  ButtonDropdown,
  ButtonGroup,
  Calendar,
  Capacity,
  Card,
  Cascader,
  Diff,
  EmojiPicker,
  JsonViewer,
  Schedule,
  Carousel,
  Checkbox,
  Chip,
  Code,
  ColorInput,
  ColorPicker,
  Col,
  Collapse,
  Combobox,
  Container,
  ContextMenu,
  DatePicker,
  DateTimePicker,
  DateRangePicker,
  Description,
  Display,
  Divider,
  Dot,
  Drawer,
  Dropzone,
  Fieldset,
  FileInput,
  Grid,
  Image,
  ImageZoom,
  Input,
  Keyboard,
  Link,
  Loading,
  Mention,
  Mark,
  Menu,
  Modal,
  MiniCalendar,
  MonthPicker,
  WeekPicker,
  YearPicker,
  TimeGrid,
  TimePicker,
  NavLink,
  NProgress,
  Note,
  NumberInput,
  OverflowList,
  Page,
  Pagination,
  PhoneInput,
  PinInput,
  Popover,
  Progress,
  QuarterPicker,
  Radio,
  Rating,
  RollingNumber,
  Row,
  ScrollArea,
  Section,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  Snippet,
  Spacer,
  AppShell,
  ColorSwatch,
  List,
  Overlay,
  LoadingOverlay,
  Flex,
  Stack,
  Group,
  Center,
  SimpleGrid,
  Spoiler,
  Spinner,
  Splitter,
  Stepper,
  Table,
  Tabs,
  Tag,
  TagsInput,
  Text,
  Textarea,
  Toggle,
  Toolbar,
  Tooltip,
  Tour,
  Tree,
  TreeSelect
} = Bolio

// an element, or the handle of a component that has none (Select)
type Ref = React.RefObject<AnyElement>

// The ref points at the element that receives the native props: the root element,
// or the native input for form controls (Checkbox, Radio, Toggle). Select keeps its
// documented imperative handle (SelectRef).
const cases: Array<[string, (ref: Ref) => React.ReactElement, string?]> = [
  ['Diff', (ref) => <Diff ref={ref} previousValue="a" currentValue="b" />],
  ['EmojiPicker', (ref) => <EmojiPicker ref={ref} data={[]} />],
  ['JsonViewer', (ref) => <JsonViewer ref={ref} value={{ a: 1 }} />],
  ['Schedule', (ref) => <Schedule ref={ref} />],
  [
    'Autocomplete',
    (ref) => <Autocomplete ref={ref} aria-label="Fruit" data={['Apple']} />,
    'INPUT'
  ],
  ['Avatar', (ref) => <Avatar ref={ref} text="BA" />],
  ['Badge', (ref) => <Badge ref={ref}>new</Badge>],
  ['GaugeChart', (ref) => <GaugeChart ref={ref} value={60} />],
  [
    'Heatmap',
    (ref) => (
      <Heatmap
        ref={ref}
        data={{}}
        startDate="2026-01-01"
        endDate="2026-02-01"
      />
    ),
    'svg'
  ],
  ['BulletChart', (ref) => <BulletChart ref={ref} value={1} ranges={[]} />],
  ['MatrixChart', (ref) => <MatrixChart ref={ref} data={[]} />, 'svg'],
  ['SunburstChart', (ref) => <SunburstChart ref={ref} data={[]} />, 'svg'],
  ['WaffleChart', (ref) => <WaffleChart ref={ref} data={[]} />],
  ['BarsList', (ref) => <BarsList ref={ref} data={[]} />],
  ['Sparkline', (ref) => <Sparkline ref={ref} data={[1, 2]} />, 'svg'],
  [
    'Breadcrumbs',
    (ref) => (
      <Breadcrumbs ref={ref}>
        <Breadcrumbs.Item>Home</Breadcrumbs.Item>
      </Breadcrumbs>
    )
  ],
  ['Button', (ref) => <Button ref={ref}>Click</Button>, 'BUTTON'],
  [
    'ButtonDropdown',
    (ref) => (
      <ButtonDropdown ref={ref}>
        <ButtonDropdown.Item main>Main</ButtonDropdown.Item>
      </ButtonDropdown>
    )
  ],
  [
    'ButtonGroup',
    (ref) => (
      <ButtonGroup ref={ref}>
        <Button>One</Button>
      </ButtonGroup>
    )
  ],
  ['Calendar', (ref) => <Calendar ref={ref} />],
  ['Capacity', (ref) => <Capacity ref={ref} value={50} />],
  ['Card', (ref) => <Card ref={ref}>Content</Card>],
  [
    'Carousel',
    (ref) => (
      <Carousel ref={ref} aria-label="Highlights">
        <div>One</div>
      </Carousel>
    ),
    'DIV'
  ],
  ['Checkbox', (ref) => <Checkbox ref={ref}>Check</Checkbox>, 'INPUT'],
  ['Code', (ref) => <Code ref={ref}>yarn add</Code>],
  ['Col', (ref) => <Col ref={ref}>col</Col>],
  [
    'Collapse',
    (ref) => (
      <Collapse ref={ref} title="Title">
        Body
      </Collapse>
    )
  ],
  [
    'ColorInput',
    (ref) => <ColorInput ref={ref} aria-label="Brand color" />,
    'INPUT'
  ],
  [
    'ColorPicker',
    (ref) => <ColorPicker ref={ref} aria-label="Brand color" />,
    'DIV'
  ],
  [
    'Combobox',
    (ref) => (
      <Combobox
        ref={ref}
        aria-label="Country"
        options={[{ value: 'br', label: 'Brazil' }]}
      />
    ),
    'INPUT'
  ],
  ['Container', (ref) => <Container ref={ref}>Content</Container>],
  [
    'ContextMenu',
    (ref) => (
      <ContextMenu ref={ref} content={<Menu.Item>Copy</Menu.Item>}>
        Area
      </ContextMenu>
    ),
    'DIV'
  ],
  ['DateTimePicker', (ref) => <DateTimePicker ref={ref} />, 'DIV'],
  [
    'DatePicker',
    (ref) => <DatePicker ref={ref} aria-label="Birthday" />,
    'INPUT'
  ],
  [
    'DateRangePicker',
    (ref) => <DateRangePicker ref={ref} aria-label="Stay" />,
    'DIV'
  ],
  ['Description', (ref) => <Description ref={ref} title="T" content="C" />],
  ['Display', (ref) => <Display ref={ref}>Content</Display>],
  ['Divider', (ref) => <Divider ref={ref} />],
  ['Dot', (ref) => <Dot ref={ref}>Dot</Dot>],
  [
    'Drawer',
    (ref) => (
      <Drawer ref={ref} visible placement="right" onClose={() => undefined}>
        Content
      </Drawer>
    )
  ],
  [
    'Dropzone',
    (ref) => <Dropzone ref={ref} aria-label="Attachments" />,
    'INPUT'
  ],
  ['FileInput', (ref) => <FileInput ref={ref} aria-label="Upload" />],
  [
    'Fieldset',
    (ref) => (
      <Fieldset ref={ref}>
        <Fieldset.Title>Title</Fieldset.Title>
      </Fieldset>
    )
  ],
  [
    'Grid',
    (ref) => (
      <Grid.Container ref={ref} gap={1}>
        <Grid xs={12}>Cell</Grid>
      </Grid.Container>
    )
  ],
  ['Image', (ref) => <Image ref={ref} src="/logo.svg" alt="logo" />],
  [
    'ImageZoom',
    (ref) => <ImageZoom ref={ref} src="/a.jpg" alt="A photo" />,
    'BUTTON'
  ],
  ['Input', (ref) => <Input ref={ref} placeholder="type" />, 'INPUT'],
  ['Keyboard', (ref) => <Keyboard ref={ref}>K</Keyboard>],
  [
    'Link',
    (ref) => (
      <Link ref={ref} href="/">
        Home
      </Link>
    ),
    'A'
  ],
  ['Loading', (ref) => <Loading ref={ref} />],
  [
    'Menu',
    (ref) => (
      <Menu ref={ref} trigger={<Button>Options</Button>}>
        <Menu.Item>Edit</Menu.Item>
      </Menu>
    )
  ],
  [
    'Modal',
    (ref) => (
      <Modal ref={ref} visible onClose={() => undefined}>
        <Modal.Title>Title</Modal.Title>
      </Modal>
    )
  ],
  ['NavLink', (ref) => <NavLink ref={ref} label="Home" />, 'BUTTON'],
  ['NProgress', (ref) => <NProgress ref={ref} value={40} />],
  ['Note', (ref) => <Note ref={ref}>Note</Note>],
  ['NumberInput', (ref) => <NumberInput ref={ref} aria-label="Qty" />, 'INPUT'],
  [
    'OverflowList',
    (ref) => (
      <OverflowList
        ref={ref}
        data={['a']}
        renderItem={(item) => <span>{item}</span>}
        renderOverflow={() => null}
      />
    )
  ],
  [
    'Page',
    (ref) => (
      <Page ref={ref}>
        <Page.Content>Content</Page.Content>
      </Page>
    )
  ],
  ['Pagination', (ref) => <Pagination ref={ref} count={5} initialPage={1} />],
  ['PhoneInput', (ref) => <PhoneInput ref={ref} />, 'DIV'],
  ['PinInput', (ref) => <PinInput ref={ref} aria-label="Code" />, 'DIV'],
  [
    'Popover',
    (ref) => (
      <Popover ref={ref} content={<span>Body</span>}>
        <span>Trigger</span>
      </Popover>
    )
  ],
  ['Progress', (ref) => <Progress ref={ref} value={30} />],
  [
    'Radio',
    (ref) => (
      <Radio.Group value="1">
        <Radio ref={ref} value="1">
          One
        </Radio>
      </Radio.Group>
    ),
    'INPUT'
  ],
  [
    'Mark',
    (ref) => (
      <Mark ref={ref} highlight="a">
        Mark
      </Mark>
    )
  ],
  ['Rating', (ref) => <Rating ref={ref} value={3} />],
  ['RollingNumber', (ref) => <RollingNumber ref={ref} value={1280} />],
  ['Row', (ref) => <Row ref={ref}>row</Row>],
  ['ScrollArea', (ref) => <ScrollArea ref={ref}>Content</ScrollArea>],
  ['Section', (ref) => <Section ref={ref}>Section</Section>],
  [
    'SegmentedControl',
    (ref) => (
      <SegmentedControl ref={ref}>
        <SegmentedControl.Item value="a">Day</SegmentedControl.Item>
      </SegmentedControl>
    ),
    'DIV'
  ],
  [
    'Select',
    (ref) => (
      <Select ref={ref} placeholder="Pick">
        <Select.Option value="1">One</Select.Option>
      </Select>
    )
  ],
  ['Skeleton', (ref) => <Skeleton ref={ref} />],
  ['Slider', (ref) => <Slider ref={ref} initialValue={20} />],
  ['Snippet', (ref) => <Snippet ref={ref} text="yarn add" />],
  ['Flex', (ref) => <Flex ref={ref}>Content</Flex>],
  ['Stack', (ref) => <Stack ref={ref}>Content</Stack>],
  ['Group', (ref) => <Group ref={ref}>Content</Group>],
  ['Center', (ref) => <Center ref={ref}>Content</Center>],
  ['SimpleGrid', (ref) => <SimpleGrid ref={ref}>Content</SimpleGrid>],
  ['Overlay', (ref) => <Overlay ref={ref} />],
  ['LoadingOverlay', (ref) => <LoadingOverlay ref={ref} />],
  [
    'List',
    (ref) => (
      <List ref={ref}>
        <List.Item>One</List.Item>
      </List>
    ),
    'UL'
  ],
  ['ColorSwatch', (ref) => <ColorSwatch ref={ref} color="#3b82f6" />],
  [
    'AppShell',
    (ref) => (
      <AppShell ref={ref} height={200}>
        <AppShell.Main>Main</AppShell.Main>
      </AppShell>
    )
  ],
  ['Spacer', (ref) => <Spacer ref={ref} h={1} />],
  ['Spoiler', (ref) => <Spoiler ref={ref}>Content</Spoiler>],
  ['Spinner', (ref) => <Spinner ref={ref} />],
  [
    'Splitter',
    (ref) => (
      <Splitter ref={ref}>
        <Splitter.Panel>A</Splitter.Panel>
        <Splitter.Panel>B</Splitter.Panel>
      </Splitter>
    ),
    'DIV'
  ],
  [
    'Stepper',
    (ref) => (
      <Stepper ref={ref} active={0}>
        <Stepper.Step label="Cart" />
      </Stepper>
    ),
    'OL'
  ],
  [
    'Table',
    (ref) => (
      <Table ref={ref} data={[{ name: 'Ada' }]}>
        <Table.Column prop="name" label="Name" />
      </Table>
    )
  ],
  [
    'Tabs',
    (ref) => (
      <Tabs ref={ref} initialValue="1">
        <Tabs.Item label="One" value="1">
          One
        </Tabs.Item>
      </Tabs>
    )
  ],
  ['Tag', (ref) => <Tag ref={ref}>Tag</Tag>],
  ['TagsInput', (ref) => <TagsInput ref={ref} aria-label="Skills" />, 'INPUT'],
  ['Text', (ref) => <Text ref={ref}>Text</Text>],
  ['Textarea', (ref) => <Textarea ref={ref} placeholder="write" />, 'TEXTAREA'],
  ['MiniCalendar', (ref) => <MiniCalendar ref={ref} />],
  ['MonthPicker', (ref) => <MonthPicker ref={ref} />],
  ['QuarterPicker', (ref) => <QuarterPicker ref={ref} />],
  ['WeekPicker', (ref) => <WeekPicker ref={ref} />],
  ['YearPicker', (ref) => <YearPicker ref={ref} />],
  ['TimeGrid', (ref) => <TimeGrid ref={ref} />],
  ['TimePicker', (ref) => <TimePicker ref={ref} aria-label="Time" />],
  ['Toggle', (ref) => <Toggle ref={ref} />, 'INPUT'],
  [
    'Tooltip',
    (ref) => (
      <Tooltip ref={ref} text="Tip">
        <span>Hover</span>
      </Tooltip>
    )
  ],
  [
    'Tour',
    (ref) => (
      <Tour
        ref={ref}
        open
        onClose={() => undefined}
        steps={[{ title: 'Welcome', content: 'A short tour' }]}
      />
    ),
    'DIV'
  ],
  [
    'Cascader',
    (ref) => (
      <Cascader
        ref={ref}
        aria-label="Place"
        data={[{ value: 'a', label: 'A' }]}
      />
    ),
    'BUTTON'
  ],
  [
    'Tree',
    (ref) => (
      <Tree ref={ref} aria-label="Files" data={[{ value: 'a', label: 'A' }]} />
    ),
    'UL'
  ],
  [
    'TreeSelect',
    (ref) => (
      <TreeSelect
        ref={ref}
        aria-label="File"
        data={[{ value: 'a', label: 'A' }]}
      />
    ),
    'BUTTON'
  ],
  ['AngleSlider', (ref) => <AngleSlider ref={ref} aria-label="Angle" />],
  ['Affix', (ref) => <Affix ref={ref}>Pinned</Affix>],
  ['Burger', (ref) => <Burger ref={ref} label="Open menu" />, 'BUTTON'],
  ['AspectRatio', (ref) => <AspectRatio ref={ref}>Frame</AspectRatio>],
  [
    'Field',
    (ref) => (
      <Field ref={ref} label="Email">
        <Input />
      </Field>
    )
  ],
  ['FileButton', (ref) => <FileButton ref={ref}>Upload</FileButton>, 'BUTTON'],
  [
    'NativeSelect',
    (ref) => (
      <NativeSelect ref={ref} aria-label="Country">
        <option value="br">Brazil</option>
      </NativeSelect>
    ),
    'SELECT'
  ],
  ['RangeSlider', (ref) => <RangeSlider ref={ref} />],
  ['ScrollShadow', (ref) => <ScrollShadow ref={ref}>Content</ScrollShadow>],
  ['ThemeIcon', (ref) => <ThemeIcon ref={ref}>A</ThemeIcon>, 'SPAN'],
  [
    'CompareSlider',
    (ref) => (
      <CompareSlider
        ref={ref}
        before={<div>Before</div>}
        after={<div>After</div>}
      />
    )
  ],
  [
    'Menubar',
    (ref) => (
      <Menubar ref={ref}>
        <Menubar.Menu label="File">x</Menubar.Menu>
      </Menubar>
    )
  ],
  [
    'NavigationMenu',
    (ref) => (
      <NavigationMenu ref={ref} aria-label="Main">
        <NavigationMenu.Item label="Docs" href="#" />
      </NavigationMenu>
    ),
    'NAV'
  ],
  ['ChatMessage', (ref) => <ChatMessage ref={ref}>Hello</ChatMessage>],
  ['PromptInput', (ref) => <PromptInput ref={ref} />, 'FORM'],
  [
    'DataGrid',
    (ref) => (
      <DataGrid
        ref={ref}
        data={[{ name: 'Ada' }]}
        columns={[{ prop: 'name', label: 'Name' }]}
      />
    )
  ],
  [
    'Kanban',
    (ref) => (
      <Kanban
        ref={ref}
        initialValue={[{ id: 'a', title: 'To do', cards: [] }]}
      />
    )
  ],
  ['RichTextEditor', (ref) => <RichTextEditor ref={ref} />],
  [
    'ToggleGroup',
    (ref) => (
      <ToggleGroup ref={ref} aria-label="Style">
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      </ToggleGroup>
    )
  ],
  [
    'MaskInput',
    (ref) => <MaskInput ref={ref} aria-label="Phone" mask="###" />,
    'INPUT'
  ],
  ['JsonInput', (ref) => <JsonInput ref={ref} aria-label="Data" />, 'TEXTAREA'],
  ['QRCode', (ref) => <QRCode ref={ref} value="Hello" />, 'svg'],
  [
    'TableOfContents',
    (ref) => (
      <TableOfContents
        ref={ref}
        headings={[{ id: 'a', label: 'Install', level: 2 }]}
      />
    ),
    'NAV'
  ],
  ['ColorArea', (ref) => <ColorArea ref={ref} />],
  ['HueSlider', (ref) => <HueSlider ref={ref} />, 'INPUT'],
  ['AlphaSlider', (ref) => <AlphaSlider ref={ref} />, 'INPUT'],
  [
    'ColorSwatchPicker',
    (ref) => (
      <ColorSwatchPicker ref={ref} aria-label="Color" colors={['#0070f3']} />
    )
  ],
  ['Reasoning', (ref) => <Reasoning ref={ref}>Text</Reasoning>],
  ['Terminal', (ref) => <Terminal ref={ref} lines={[{ text: 'Done' }]} />],
  ['ApprovalCard', (ref) => <ApprovalCard ref={ref} title="Send" />],
  ['ChatAttachment', (ref) => <ChatAttachment ref={ref} name="report.pdf" />],
  [
    'ChatConversation',
    (ref) => (
      <ChatConversation ref={ref}>
        <p>Hello</p>
      </ChatConversation>
    )
  ],
  ['ChatListView', (ref) => <ChatListView ref={ref} items={[]} />, 'NAV'],
  [
    'ChatSource',
    (ref) => <ChatSource ref={ref} href="https://example.com" />,
    'A'
  ],
  ['ChatTool', (ref) => <ChatTool ref={ref} name="search" />],
  [
    'PromptSuggestion',
    (ref) => <PromptSuggestion ref={ref} suggestions={['Summarize']} />
  ],
  [
    'TextShimmer',
    (ref) => <TextShimmer ref={ref}>Thinking</TextShimmer>,
    'SPAN'
  ],
  ['ActionBar', (ref) => <ActionBar ref={ref} count={1} fixed={false} />],
  [
    'EmojiReactionButton',
    (ref) => <EmojiReactionButton ref={ref} emoji="👍" label="Thumbs up" />,
    'BUTTON'
  ],
  ['TrendChip', (ref) => <TrendChip ref={ref} value={3} />, 'SPAN'],
  ['Navbar', (ref) => <Navbar ref={ref} brand="Acme" />, 'HEADER'],
  ['Sidebar', (ref) => <Sidebar ref={ref} />, 'NAV'],
  ['Alert', (ref) => <Alert ref={ref}>Your trial ends soon.</Alert>],
  ['Chip', (ref) => <Chip ref={ref}>React</Chip>, 'INPUT'],
  [
    'Toolbar',
    (ref) => (
      <Toolbar ref={ref} aria-label="Formatting">
        <button type="button">Bold</button>
      </Toolbar>
    )
  ],
  [
    'Mention',
    (ref) => (
      <Mention
        ref={ref}
        aria-label="Comment"
        options={[{ value: 'ana', label: 'Ana Souza' }]}
      />
    ),
    'TEXTAREA'
  ]
]

describe('ref: every component forwards it to a DOM element', () => {
  let errorSpy: jest.SpyInstance

  beforeEach(() => {
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    errorSpy.mockRestore()
  })

  // a rest parameter keeps jest from passing its `done` callback as `tag`
  it.each(cases)('%s', (...row) => {
    const [name, factory, tag] = row as (typeof cases)[number]
    const ref: Ref = React.createRef()
    render(<BolioUIProvider>{factory(ref)}</BolioUIProvider>)

    if (name === 'Select') {
      expect(ref.current).toEqual(
        expect.objectContaining({
          focus: expect.any(Function),
          blur: expect.any(Function)
        })
      )
    } else {
      // Sparkline, Heatmap and QRCode are svg, every other component is an HTML element
      expect(ref.current).toBeInstanceOf(
        [
          'Sparkline',
          'Heatmap',
          'MatrixChart',
          'SunburstChart',
          'QRCode'
        ].includes(name)
          ? SVGElement
          : HTMLElement
      )
    }
    if (tag) expect(ref.current.tagName).toBe(tag)
    // no "Function components cannot be given refs" warning
    expect(errorSpy.mock.calls.map((call) => String(call[0]))).toEqual([])
  })
})
