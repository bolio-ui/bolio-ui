// Default render of every component, shared by the smoke and accessibility tests.
import React from 'react'
import * as Bolio from '..'

const {
  ActionBar,
  Affix,
  Alert,
  AlphaSlider,
  AngleSlider,
  ApprovalCard,
  AspectRatio,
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
  DownloadTrigger,
  EmojiReactionButton,
  Field,
  FileButton,
  HueSlider,
  JsonInput,
  Kanban,
  MaskInput,
  MatrixChart,
  Menubar,
  ModelSelector,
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
  Collapse,
  Combobox,
  Container,
  ContextMenu,
  CssBaseline,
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

export const cases: Array<[string, () => React.ReactElement]> = [
  ['Diff', () => <Diff previousValue="a" currentValue="b" />],
  [
    'EmojiPicker',
    () => (
      <EmojiPicker
        data={[
          {
            id: 'faces',
            label: 'Faces',
            emojis: [{ emoji: '😀', name: 'grinning face' }]
          }
        ]}
      />
    )
  ],
  ['JsonViewer', () => <JsonViewer value={{ a: 1, b: [1, 2] }} />],
  ['Schedule', () => <Schedule onSlotClick={() => undefined} />],
  [
    'Autocomplete',
    () => <Autocomplete aria-label="Fruit" data={['Apple', 'Pear']} />
  ],
  ['Avatar', () => <Avatar text="BA" />],
  ['Badge', () => <Badge>new</Badge>],
  ['GaugeChart', () => <GaugeChart aria-label="CPU" value={60} />],
  [
    'Heatmap',
    () => (
      <Heatmap
        aria-label="Activity"
        data={{ '2026-01-02': 3 }}
        startDate="2026-01-01"
        endDate="2026-03-01"
      />
    )
  ],
  [
    'BulletChart',
    () => (
      <BulletChart
        aria-label="Revenue"
        value={270}
        target={250}
        ranges={[{ value: 150 }, { value: 300 }]}
      />
    )
  ],
  [
    'MatrixChart',
    () => (
      <MatrixChart
        aria-label="Deploys"
        data={[
          { x: 'Mon', y: 'api', value: 4 },
          { x: 'Tue', y: 'api', value: null }
        ]}
      />
    )
  ],
  [
    'SunburstChart',
    () => (
      <SunburstChart
        aria-label="Stock"
        data={[{ name: 'Fruit', children: [{ name: 'Apple', value: 3 }] }]}
      />
    )
  ],
  [
    'WaffleChart',
    () => (
      <WaffleChart aria-label="Share" data={[{ name: 'Chrome', value: 65 }]} />
    )
  ],
  ['BarsList', () => <BarsList data={[{ name: 'React', value: 10 }]} />],
  ['Sparkline', () => <Sparkline aria-label="Visits" data={[1, 3, 2]} />],
  [
    'Breadcrumbs',
    () => (
      <Breadcrumbs>
        <Breadcrumbs.Item>Home</Breadcrumbs.Item>
        <Breadcrumbs.Item>Docs</Breadcrumbs.Item>
      </Breadcrumbs>
    )
  ],
  ['Button', () => <Button>Click</Button>],
  [
    'ButtonDropdown',
    () => (
      <ButtonDropdown>
        <ButtonDropdown.Item main>Main</ButtonDropdown.Item>
        <ButtonDropdown.Item>Other</ButtonDropdown.Item>
      </ButtonDropdown>
    )
  ],
  [
    'ButtonGroup',
    () => (
      <ButtonGroup>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
  ],
  ['Calendar', () => <Calendar value={new Date(2026, 0, 15)} />],
  ['Capacity', () => <Capacity value={50} />],
  ['Card', () => <Card>Content</Card>],
  [
    'Carousel',
    () => (
      <Carousel aria-label="Highlights">
        <div>One</div>
        <div>Two</div>
      </Carousel>
    )
  ],
  ['Checkbox', () => <Checkbox>Check</Checkbox>],
  ['Code', () => <Code>yarn add</Code>],
  [
    'Code with tabs',
    () => (
      <Code block tabs={['app.js', 'main.js']}>
        yarn add
      </Code>
    )
  ],
  [
    'Collapse',
    () => (
      <Collapse title="Title" subtitle="Sub">
        Body
      </Collapse>
    )
  ],
  [
    'ColorInput',
    () => <ColorInput aria-label="Brand color" initialValue="#2563eb" />
  ],
  [
    'ColorPicker',
    () => <ColorPicker aria-label="Brand color" initialValue="#2563eb" />
  ],
  [
    'Combobox',
    () => (
      <Combobox
        aria-label="Country"
        options={[{ value: 'br', label: 'Brazil' }]}
      />
    )
  ],
  ['Container', () => <Container>Content</Container>],
  [
    'ContextMenu',
    () => <ContextMenu content={<Menu.Item>Copy</Menu.Item>}>Area</ContextMenu>
  ],
  ['CssBaseline', () => <CssBaseline />],
  ['DatePicker', () => <DatePicker aria-label="Birthday" />],
  ['DateTimePicker', () => <DateTimePicker />],
  ['DateRangePicker', () => <DateRangePicker aria-label="Stay" />],
  ['Description', () => <Description title="T" content="C" />],
  ['Display', () => <Display caption="Caption">Content</Display>],
  ['Divider', () => <Divider />],
  ['Dot', () => <Dot>Dot</Dot>],
  [
    'Drawer',
    () => (
      <Drawer visible={false} placement="right" onClose={() => undefined}>
        Content
      </Drawer>
    )
  ],
  ['Dropzone', () => <Dropzone aria-label="Attachments" />],
  ['FileInput', () => <FileInput aria-label="Upload" />],
  [
    'Fieldset',
    () => (
      <Fieldset>
        <Fieldset.Title>Title</Fieldset.Title>
        <Fieldset.Subtitle>Sub</Fieldset.Subtitle>
      </Fieldset>
    )
  ],
  [
    'Grid',
    () => (
      <Grid.Container gap={1}>
        <Grid xs={12}>Cell</Grid>
      </Grid.Container>
    )
  ],
  ['Image', () => <Image src="/logo.svg" alt="logo" width={20} height={20} />],
  ['ImageZoom', () => <ImageZoom src="/a.jpg" alt="A photo" />],
  ['Input', () => <Input placeholder="type" />],
  ['Input.Password', () => <Input.Password placeholder="secret" />],
  ['Keyboard', () => <Keyboard>K</Keyboard>],
  ['Link', () => <Link href="/">Home</Link>],
  ['Loading', () => <Loading />],
  [
    'Menu',
    () => (
      <Menu trigger={<Button>Options</Button>}>
        <Menu.Item>Edit</Menu.Item>
      </Menu>
    )
  ],
  [
    'Modal',
    () => (
      <Modal visible={false} onClose={() => undefined}>
        <Modal.Title>Title</Modal.Title>
      </Modal>
    )
  ],
  [
    'NavLink',
    () => (
      <NavLink label="Settings" defaultOpened>
        <NavLink label="Profile" href="#" active />
      </NavLink>
    )
  ],
  ['NProgress', () => <NProgress value={40} />],
  ['Note', () => <Note>Note</Note>],
  ['NumberInput', () => <NumberInput aria-label="Quantity" min={0} />],
  [
    'OverflowList',
    () => (
      <OverflowList
        data={['a', 'b']}
        renderItem={(item) => <span>{item}</span>}
        renderOverflow={(hidden) => <span>+{hidden.length}</span>}
      />
    )
  ],
  [
    'Page',
    () => (
      <Page>
        <Page.Content>Content</Page.Content>
      </Page>
    )
  ],
  ['Pagination', () => <Pagination count={5} initialPage={1} />],
  ['PhoneInput', () => <PhoneInput initialValue="+5511999999999" />],
  ['PinInput', () => <PinInput aria-label="Code" numeric initialValue="12" />],
  [
    'Popover',
    () => (
      <Popover content={<span>Body</span>}>
        <span>Trigger</span>
      </Popover>
    )
  ],
  ['Progress', () => <Progress value={30} />],
  [
    'QuarterPicker',
    () => <QuarterPicker initialValue={new Date(2026, 3, 1)} />
  ],
  [
    'Radio',
    () => (
      <Radio.Group value="1" onChange={() => undefined}>
        <Radio value="1">One</Radio>
        <Radio value="2">Two</Radio>
      </Radio.Group>
    )
  ],
  ['Mark', () => <Mark highlight="a">Mark</Mark>],
  ['Rating', () => <Rating value={3} />],
  ['RollingNumber', () => <RollingNumber value={1280} />],
  [
    'Row',
    () => (
      <Row>
        <span>Row</span>
      </Row>
    )
  ],
  ['ScrollArea', () => <ScrollArea height="100px">Content</ScrollArea>],
  ['Section', () => <Section>Section</Section>],
  [
    'SegmentedControl',
    () => (
      <SegmentedControl initialValue="a" aria-label="Period">
        <SegmentedControl.Item value="a">Day</SegmentedControl.Item>
        <SegmentedControl.Item value="b">Week</SegmentedControl.Item>
      </SegmentedControl>
    )
  ],
  [
    'Select',
    () => (
      <Select placeholder="Pick">
        <Select.Option value="1">One</Select.Option>
        <Select.Option value="2">Two</Select.Option>
      </Select>
    )
  ],
  ['Skeleton', () => <Skeleton lines={2} />],
  ['Slider', () => <Slider initialValue={20} />],
  ['Snippet', () => <Snippet text="yarn add @bolio-ui/core" />],
  ['Flex', () => <Flex>Content</Flex>],
  ['Stack', () => <Stack>Content</Stack>],
  ['Group', () => <Group>Content</Group>],
  ['Center', () => <Center>Content</Center>],
  ['SimpleGrid', () => <SimpleGrid cols={2}>Content</SimpleGrid>],
  ['Overlay', () => <Overlay />],
  ['LoadingOverlay', () => <LoadingOverlay />],
  [
    'List',
    () => (
      <List>
        <List.Item>One</List.Item>
      </List>
    )
  ],
  ['ColorSwatch', () => <ColorSwatch color="#3b82f6" />],
  [
    'AppShell',
    () => (
      <AppShell height={200}>
        <AppShell.Header>Header</AppShell.Header>
        <AppShell.Main>Main</AppShell.Main>
      </AppShell>
    )
  ],
  ['Spacer', () => <Spacer h={1} />],
  ['Spoiler', () => <Spoiler>Content</Spoiler>],
  ['Spinner', () => <Spinner />],
  [
    'Splitter',
    () => (
      <Splitter aria-label="Layout">
        <Splitter.Panel defaultSize={30}>A</Splitter.Panel>
        <Splitter.Panel>B</Splitter.Panel>
      </Splitter>
    )
  ],
  [
    'Stepper',
    () => (
      <Stepper active={1} aria-label="Checkout">
        <Stepper.Step label="Cart" />
        <Stepper.Step label="Payment" />
      </Stepper>
    )
  ],
  [
    'Table',
    () => (
      <Table data={[{ name: 'Ada' }]}>
        <Table.Column prop="name" label="Name" />
      </Table>
    )
  ],
  [
    'Tabs',
    () => (
      <Tabs initialValue="1">
        <Tabs.Item label="One" value="1">
          One
        </Tabs.Item>
        <Tabs.Item label="Two" value="2">
          Two
        </Tabs.Item>
      </Tabs>
    )
  ],
  ['Tag', () => <Tag>Tag</Tag>],
  [
    'TagsInput',
    () => <TagsInput aria-label="Skills" initialValue={['React']} />
  ],
  ['Text', () => <Text h1>Title</Text>],
  ['Textarea', () => <Textarea placeholder="write" />],
  ['MiniCalendar', () => <MiniCalendar defaultDate={new Date(2026, 10, 9)} />],
  ['MonthPicker', () => <MonthPicker initialValue={new Date(2026, 10, 1)} />],
  ['WeekPicker', () => <WeekPicker defaultMonth={new Date(2026, 10, 1)} />],
  ['YearPicker', () => <YearPicker initialValue={new Date(2026, 0, 1)} />],
  ['TimeGrid', () => <TimeGrid initialValue="09:30" />],
  ['TimePicker', () => <TimePicker aria-label="Time" initialValue="09:30" />],
  ['Toggle', () => <Toggle />],
  [
    'Tooltip',
    () => (
      <Tooltip text="Tip">
        <span>Hover</span>
      </Tooltip>
    )
  ],
  [
    'Tour',
    () => (
      <Tour
        open
        onClose={() => undefined}
        steps={[{ title: 'Welcome', content: 'A short tour' }]}
      />
    )
  ],
  [
    'Cascader',
    () => (
      <Cascader
        aria-label="Place"
        data={[{ value: 'a', label: 'A' }]}
        initialValue={['a']}
      />
    )
  ],
  [
    'Tree',
    () => (
      <Tree
        aria-label="Files"
        data={[
          { value: 'a', label: 'A', children: [{ value: 'b', label: 'B' }] }
        ]}
        initialExpanded={['a']}
      />
    )
  ],
  [
    'TreeSelect',
    () => (
      <TreeSelect
        aria-label="File"
        data={[{ value: 'a', label: 'A' }]}
        initialValue="a"
      />
    )
  ],
  ['AngleSlider', () => <AngleSlider aria-label="Angle" initialValue={45} />],
  [
    'Affix',
    () => (
      <Affix bottom={20} right={20}>
        Pinned
      </Affix>
    )
  ],
  ['Burger', () => <Burger label="Open menu" />],
  [
    'AspectRatio',
    () => (
      <AspectRatio ratio={2}>
        <div>Frame</div>
      </AspectRatio>
    )
  ],
  [
    'DownloadTrigger',
    () => (
      <DownloadTrigger data="a" fileName="a.txt">
        <button type="button">Download</button>
      </DownloadTrigger>
    )
  ],
  [
    'Field',
    () => (
      <Field
        label="Email"
        description="We send the receipt here."
        error="Enter a valid email"
      >
        <Input />
      </Field>
    )
  ],
  ['FileButton', () => <FileButton>Upload</FileButton>],
  [
    'NativeSelect',
    () => (
      <NativeSelect aria-label="Country">
        <option value="br">Brazil</option>
      </NativeSelect>
    )
  ],
  ['RangeSlider', () => <RangeSlider initialValue={[20, 80]} />],
  ['ScrollShadow', () => <ScrollShadow h="5em">Content</ScrollShadow>],
  [
    'ThemeIcon',
    () => (
      <ThemeIcon type="success" light>
        A
      </ThemeIcon>
    )
  ],
  [
    'CompareSlider',
    () => <CompareSlider before={<div>Before</div>} after={<div>After</div>} />
  ],
  [
    'Menubar',
    () => (
      <Menubar>
        <Menubar.Menu label="File">
          <Menu.Item>New</Menu.Item>
        </Menubar.Menu>
      </Menubar>
    )
  ],
  [
    'NavigationMenu',
    () => (
      <NavigationMenu aria-label="Main">
        <NavigationMenu.Item label="Docs" href="#" />
      </NavigationMenu>
    )
  ],
  ['ChatMessage', () => <ChatMessage copyValue="Hi">Hello</ChatMessage>],
  ['PromptInput', () => <PromptInput onSubmit={() => {}} />],
  [
    'DataGrid',
    () => (
      <DataGrid
        data={[{ name: 'Ada' }]}
        columns={[{ prop: 'name', label: 'Name' }]}
      />
    )
  ],
  [
    'Kanban',
    () => <Kanban initialValue={[{ id: 'a', title: 'To do', cards: [] }]} />
  ],
  ['RichTextEditor', () => <RichTextEditor initialValue="<p>Hello</p>" />],
  [
    'ToggleGroup',
    () => (
      <ToggleGroup aria-label="Style">
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      </ToggleGroup>
    )
  ],
  ['MaskInput', () => <MaskInput aria-label="Phone" mask="(###) ###-####" />],
  ['JsonInput', () => <JsonInput aria-label="Data" initialValue='{"a":1}' />],
  ['QRCode', () => <QRCode value="https://bolio-ui.com" />],
  [
    'TableOfContents',
    () => (
      <TableOfContents headings={[{ id: 'a', label: 'Install', level: 2 }]} />
    )
  ],
  ['ColorArea', () => <ColorArea initialValue="#0070f3" />],
  ['HueSlider', () => <HueSlider initialValue={210} />],
  ['AlphaSlider', () => <AlphaSlider color="#0070f3" />],
  [
    'ColorSwatchPicker',
    () => (
      <ColorSwatchPicker aria-label="Color" colors={['#0070f3', '#ff0080']} />
    )
  ],
  [
    'Reasoning',
    () => <Reasoning duration={3}>Two seats fit the Team plan.</Reasoning>
  ],
  [
    'ModelSelector',
    () => (
      <ModelSelector
        models={[{ value: 'fast', label: 'Fast', provider: 'Acme' }]}
      />
    )
  ],
  [
    'Terminal',
    () => (
      <Terminal
        title="~/app"
        lines={[{ type: 'command', text: 'yarn' }, { text: 'Done' }]}
      />
    )
  ],
  [
    'ApprovalCard',
    () => <ApprovalCard title="Send the invoice" description="To Acme" />
  ],
  [
    'ChatAttachment',
    () => <ChatAttachment name="report.pdf" size={2048} onRemove={() => {}} />
  ],
  [
    'ChatConversation',
    () => (
      <ChatConversation>
        <p>Hello</p>
      </ChatConversation>
    )
  ],
  [
    'ChatListView',
    () => (
      <ChatListView
        items={[{ id: '1', title: 'Pricing', group: 'Today' }]}
        onDelete={() => {}}
      />
    )
  ],
  ['ChatSource', () => <ChatSource index={1} href="https://example.com" />],
  [
    'ChatTool',
    () => <ChatTool name="search" input={{ q: 'a' }} output="ok" initialOpen />
  ],
  [
    'PromptSuggestion',
    () => <PromptSuggestion suggestions={['Summarize', 'Translate']} />
  ],
  ['TextShimmer', () => <TextShimmer>Thinking</TextShimmer>],
  [
    'ActionBar',
    () => (
      <ActionBar count={2} fixed={false} onClear={() => {}}>
        <button type="button">Archive</button>
      </ActionBar>
    )
  ],
  [
    'EmojiReactionButton',
    () => <EmojiReactionButton emoji="👍" count={3} label="Thumbs up" />
  ],
  ['TrendChip', () => <TrendChip value={-4.2} />],
  [
    'Navbar',
    () => (
      <Navbar brand="Acme">
        <Navbar.Link href="#" active>
          Home
        </Navbar.Link>
      </Navbar>
    )
  ],
  [
    'Sidebar',
    () => (
      <Sidebar header="Acme" collapsible>
        <Sidebar.Section title="Main">
          <Sidebar.Item href="#" active badge={2}>
            Inbox
          </Sidebar.Item>
          <Sidebar.Item>Settings</Sidebar.Item>
        </Sidebar.Section>
      </Sidebar>
    )
  ],
  ['Alert', () => <Alert title="Heads up">Your trial ends soon.</Alert>],
  [
    'Chip',
    () => (
      <Chip.Group multiple aria-label="Stack">
        <Chip value="react">React</Chip>
        <Chip value="vue">Vue</Chip>
      </Chip.Group>
    )
  ],
  [
    'Toolbar',
    () => (
      <Toolbar aria-label="Formatting">
        <button type="button">Bold</button>
        <Toolbar.Separator />
        <button type="button">Italic</button>
      </Toolbar>
    )
  ],
  [
    'Mention',
    () => (
      <Mention
        aria-label="Comment"
        options={[{ value: 'ana', label: 'Ana Souza' }]}
      />
    )
  ]
]
