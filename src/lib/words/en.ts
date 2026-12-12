// Every word and spoken name the library's blocks use, in English (spec 2026-12-12, criterion 9). Slice 1's words
// files for each language take this shape; a block never types a word of its own. The words are the approved
// mockups' (docs/mockups/player/), which pass the drunk-grandma test.

export const words = {
  common: {
    back: "Back",
    close: "Close",
    done: "Done",
    undo: "Undo",
    tryAgain: "Try again",
    sending: "Sending",
    saving: "Saving",
    loading: "Loading",
    didntSave: "Didn't save. Try again.",
    didntSend: "Didn't send",
    didntUndo: "Didn't undo. Try again.",
    more: "More",
    search: "Search",
    share: "Share",
    settings: "Settings",
    signIn: "Sign in",
  },
  language: { button: "Language" },
  wordmark: { name: "Ruken" },
  menu: {
    label: "Main",
    feed: "Feed",
    studio: "Studio",
    inbox: "Inbox",
    you: "You",
    /** The inbox's spoken name with its count, read aloud as one line. */
    inboxNew: (count: number) => `Inbox, ${count} new`,
  },
  rooms: {
    open: "Rooms",
    label: "Rooms",
    lookUp: "Look up",
    /** A room's spoken name with its count, read aloud as one line. */
    withCount: (room: string, count: number) => `${room}, ${count} waiting`,
  },
  toast: { label: "What just happened" },
  card: {
    leaveTitle: "Leave without saving?",
    leaveLine: "Your changes will be lost.",
    leave: "Leave",
    keepEditing: "Keep editing",
  },
  sound: { turnOn: "Turn sound on", turnOff: "Turn sound off" },
  play: { play: "Play", playtest: "Playtest", startPlaytesting: "Start playtesting", wishlist: "Wishlist", wishlisted: "On your wishlist" },
  follow: { follow: "Follow", following: "Following", unfollowed: (name: string) => `You unfollowed ${name}` },
  rail: { like: "Like", save: "Save", repost: "Repost", share: "Share", more: "More" },
  copy: { copy: "Copy link", copied: "Copied" },
  stars: { label: (count: number) => `${count} of 5 stars`, pick: (count: number) => (count === 1 ? "1 star" : `${count} stars`) },
  verified: { maker: "Verified maker", studio: "Verified studio" },
  pad: {
    help: "Gamepad help",
    helpTitle: "Gamepad help",
    jobs: {
      move: "Move",
      scroll: "Scroll",
      choose: "Choose",
      back: "Back",
      game: "Menu",
      help: "Help",
      tabs: "Tabs",
      "menu-l": "Menu bar",
      "menu-r": "Menu bar",
    },
    hints: "Gamepad buttons",
    choose: "Choose",
    close: "Close",
    move: "Move",
  },
} as const;

export type Words = typeof words;
