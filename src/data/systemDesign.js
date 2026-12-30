/* ──────────────────────────────────────────────────────────────
   System Design practice: the problems, by unit of the System Design
   section (see learnerModules.js). practiceBank.js turns each into a
   practice item; the page is pages/DashboardDesign.jsx.
   `perDay` drives both the Scale Requirements text and the simulation.
   `wants` are the parts this design should use: each is one of the
   checks shown after Submit (`any` = component kinds that satisfy it).
   ────────────────────────────────────────────────────────────── */

const M = 1000000;

export const SD_PROBLEMS = {
  foundations: [
    {
      title: 'Design a URL Shortener', level: 'Easy', tags: ['Storage', 'Hashing', 'Caching'],
      statement: 'Design a scalable URL shortening service that converts long URLs into short, unique aliases and redirects users to the original URL.',
      functional: ['Given a long URL, generate a unique short URL.', 'When a user accesses a short URL, redirect them to the original long URL.', 'Users should optionally be able to pick a custom short link.', 'Links should expire after a default timespan; users can set the expiration.'],
      nonFunctional: ['Highly available: up 99.99% of the time.', 'Low latency: redirection should happen in milliseconds.', 'Scalable: support millions of reads and writes per day.', 'Durable: short links persist for the configured duration.'],
      perDay: { reads: 100 * M, writes: M }, latency: 100,
      scale: ['Data retention: 365 days', 'An analytics event is emitted on every redirect.'],
      wants: [{ any: ['cache'], label: 'Popular links come from a cache', tip: 'Reads are 100 times the writes. Connect the server to a Cache as well as the database.' }],
      questions: ['How do you generate a short code that is always unique?', 'What do you keep in the cache, and when does an entry leave it?', 'How do links expire without slowing down redirects?']
    },
    {
      title: 'Design a Rate Limiter', level: 'Medium', tags: ['Counters', 'Caching', 'API Gateway'],
      statement: 'Design a service that limits how many requests each user can send to an API in a given time, and turns away the rest.',
      functional: ['Allow or block each request based on the user’s limit.', 'Support different limits for different APIs.', 'Tell blocked users when they can try again.', 'Let the team change limits without a restart.'],
      nonFunctional: ['Low latency: the check adds only a few milliseconds.', 'Accurate: counts stay correct across many servers.', 'Highly available: a failed limiter must not take the API down.'],
      perDay: { reads: 200 * M, writes: 20 * M }, latency: 120,
      scale: ['Active users: 10 million', 'Counters are kept for 24 hours.'],
      wants: [
        { any: ['gateway'], label: 'Requests are checked at the API gateway', tip: 'Put an API Gateway in front of your servers so blocked requests stop early.' },
        { any: ['cache'], label: 'Counters live in memory', tip: 'Counting in a database is slow. Connect a Cache for the counters.' }
      ],
      questions: ['Which algorithm do you use to count requests, and why?', 'How do counts stay correct when many servers update them?', 'What happens to requests if the limiter itself is down?']
    },
    {
      title: 'Design an Image Hosting Service', level: 'Medium', tags: ['CDN', 'Object Storage', 'Uploads'],
      statement: 'Design a service where users upload images and anyone with the link can view them quickly from anywhere in the world.',
      functional: ['Upload an image and get a link to share.', 'Open an image from its link.', 'Create smaller sizes for previews.', 'Let the owner delete an image.'],
      nonFunctional: ['Low latency: images load fast in every region.', 'Durable: an uploaded image is never lost.', 'Cost aware: serving popular images should stay cheap.'],
      perDay: { reads: 300 * M, writes: 2 * M }, latency: 120,
      scale: ['Average image size: 500 KB', 'Images are kept until deleted.'],
      wants: [
        { any: ['storage'], label: 'Image files sit in object storage', tip: 'Databases are a poor home for files. Connect Object Storage to your server.' },
        { any: ['cdn'], label: 'Images are served through a CDN', tip: 'Put a CDN between the Client and your servers to serve images close to users.' }
      ],
      questions: ['How does an upload travel from the user to storage?', 'Where are the smaller sizes created, and when?', 'How do you remove a deleted image from the CDN?']
    }
  ],
  data: [
    {
      title: 'Design a Game Leaderboard', level: 'Easy', tags: ['Ranking', 'Caching', 'NoSQL'],
      statement: 'Design a leaderboard that records player scores and shows the top players and each player’s own rank.',
      functional: ['Save a player’s score after each game.', 'Show the top 100 players.', 'Show a player’s own rank and the players around it.', 'Start a fresh board every week.'],
      nonFunctional: ['Low latency: a rank loads in milliseconds.', 'Fresh: new scores show up within a few seconds.', 'Durable: scores survive a restart.'],
      perDay: { reads: 50 * M, writes: 10 * M }, latency: 100,
      scale: ['Players: 5 million', 'Old boards are kept for 90 days.'],
      wants: [{ any: ['cache'], label: 'Rankings are read from memory', tip: 'Sorting millions of scores on each read is slow. Connect a Cache that keeps them in order.' }],
      questions: ['Which data structure keeps players in ranked order?', 'How do you find the rank of one player quickly?', 'How do you rebuild the board if the cache is lost?']
    },
    {
      title: 'Design a Product Catalogue', level: 'Medium', tags: ['SQL', 'Replication', 'Search'],
      statement: 'Design the product catalogue of an online store: shoppers browse and search products, and sellers update them.',
      functional: ['Show a product with its price and stock.', 'Search products by name and filter by category.', 'Let sellers add and edit products.', 'Show price changes to shoppers soon after an edit.'],
      nonFunctional: ['Highly available: shoppers can browse at all times.', 'Low latency: product pages load in under 150 ms.', 'Read heavy: browsing must not slow down edits.'],
      perDay: { reads: 250 * M, writes: M / 2 }, latency: 150,
      scale: ['Products: 20 million', 'Sale days bring sudden spikes.'],
      wants: [
        { any: ['replica'], label: 'Reads go to a read replica', tip: 'Connect your server to a Read Replica too, so browsing doesn’t load the main database.' },
        { any: ['search'], label: 'Search has its own index', tip: 'Text search is slow in SQL. Connect a Search Index to your server.' }
      ],
      questions: ['How do you keep the search index in step with the database?', 'What does a shopper see if a replica is a few seconds behind?', 'How would you split the data if one database is not enough?']
    },
    {
      title: 'Design a Web Crawler', level: 'Hard', tags: ['Queues', 'Workers', 'Object Storage'],
      statement: 'Design a crawler that takes a list of web addresses, downloads each page, saves it, and follows the links it finds.',
      functional: ['Accept addresses to crawl.', 'Download pages and save their content.', 'Find new links and add them to the list.', 'Never crawl the same page twice in a day.'],
      nonFunctional: ['Polite: respect each site’s crawl rules.', 'Scalable: add workers to crawl faster.', 'Reliable: a failed download is tried again.'],
      perDay: { reads: 5 * M, writes: 40 * M }, latency: 150,
      scale: ['Average page size: 100 KB', 'Pages are kept for 30 days.'],
      wants: [
        { any: ['queue'], label: 'Addresses wait in a queue', tip: 'Send new addresses to a Message Queue so a rush doesn’t overload the crawler.' },
        { any: ['worker'], label: 'Workers download the pages', tip: 'Connect the queue to a Worker that does the slow download.' },
        { any: ['storage'], label: 'Pages are saved in object storage', tip: 'Connect your workers to Object Storage for page content.' }
      ],
      questions: ['How do you avoid crawling the same page twice?', 'How do you limit how often you hit one site?', 'What happens when a worker stops halfway through a page?']
    }
  ],
  'high-level-design': [
    {
      title: 'Design a Chat System', level: 'Medium', tags: ['Messaging', 'NoSQL', 'Queues'],
      statement: 'Design a chat app where people send messages one to one and in groups, and see their history on any device.',
      functional: ['Send and receive messages in real time.', 'Support groups of up to 500 people.', 'Show sent, delivered and read status.', 'Keep message history on every device.'],
      nonFunctional: ['Low latency: messages arrive in under a second.', 'Reliable: no message is lost or shown twice.', 'Ordered: messages in a chat stay in order.'],
      perDay: { reads: 400 * M, writes: 100 * M }, latency: 150,
      scale: ['Daily active users: 20 million', 'Messages are kept for 5 years.'],
      wants: [
        { any: ['nosql'], label: 'Messages are kept in a NoSQL database', tip: 'Chat writes a lot of small records. Use a NoSQL DB, which takes far more writes than SQL.' },
        { any: ['queue'], label: 'Delivery goes through a queue', tip: 'Add a Message Queue so messages wait safely when someone is offline.' }
      ],
      questions: ['How does a message reach someone who is online?', 'How do you keep messages in the right order?', 'How do you handle a message to a group of 500 people?']
    },
    {
      title: 'Design a News Feed', level: 'Hard', tags: ['Fan-out', 'Caching', 'Queues'],
      statement: 'Design the home feed of a social app: people follow others and see a feed of their latest posts.',
      functional: ['Publish a post with text or images.', 'Show a feed of posts from people you follow.', 'Follow and unfollow people.', 'Load older posts while scrolling.'],
      nonFunctional: ['Low latency: the feed opens in under 150 ms.', 'Highly available: an older feed is better than none.', 'Fresh: new posts show up within a minute.'],
      perDay: { reads: 500 * M, writes: 5 * M }, latency: 150,
      scale: ['Average follows per user: 200', 'Some accounts have millions of followers.'],
      wants: [
        { any: ['cache'], label: 'Ready-made feeds sit in a cache', tip: 'Building a feed on every open is slow. Connect a Cache that holds recent feeds.' },
        { any: ['queue'], label: 'New posts spread through a queue', tip: 'Send posts to a Message Queue so posting stays fast while feeds update.' }
      ],
      questions: ['Do you build feeds when posting or when reading, and why?', 'How do you handle an account with millions of followers?', 'How do you load the next page without repeating posts?']
    },
    {
      title: 'Design a Video Streaming Service', level: 'Hard', tags: ['CDN', 'Object Storage', 'Workers'],
      statement: 'Design a service where creators upload videos and viewers watch them smoothly on any device and network.',
      functional: ['Upload a video of up to 2 hours.', 'Convert each video into several qualities.', 'Stream with the quality that suits the network.', 'Remember where a viewer stopped.'],
      nonFunctional: ['Smooth: playback starts in under 2 seconds.', 'Durable: uploaded videos are never lost.', 'Cost aware: keep bandwidth cost low.'],
      perDay: { reads: 300 * M, writes: M / 2 }, latency: 150,
      scale: ['Average video size: 300 MB', 'A few videos bring most of the views.'],
      wants: [
        { any: ['cdn'], label: 'Videos stream from a CDN', tip: 'Put a CDN between the Client and your servers so video travels a short distance.' },
        { any: ['storage'], label: 'Video files sit in object storage', tip: 'Connect Object Storage for the video files.' },
        { any: ['queue'], label: 'Conversion runs in the background', tip: 'Send uploads to a Message Queue with a Worker behind it to convert them.' }
      ],
      questions: ['What happens between an upload and the video going live?', 'How does the player switch quality while playing?', 'Which videos do you keep on the CDN?']
    }
  ],
  'low-level-design': [
    {
      title: 'Design a Parking Lot System', level: 'Easy', tags: ['Bookings', 'Transactions', 'SQL'],
      statement: 'Design the system behind a chain of parking lots: it shows free spots, assigns one on entry, and charges on exit.',
      functional: ['Show how many spots are free by vehicle type.', 'Assign a spot and issue a ticket on entry.', 'Work out the fee and take payment on exit.', 'Free the spot once the vehicle leaves.'],
      nonFunctional: ['Correct: one spot is never given to two vehicles.', 'Highly available: gates keep working at all hours.', 'Low latency: a ticket prints within a second.'],
      perDay: { reads: 5 * M, writes: M / 2 }, latency: 100,
      scale: ['Parking lots: 2,000', 'Tickets are kept for 1 year.'],
      wants: [{ any: ['sql'], label: 'Bookings use a SQL database', tip: 'Assigning a spot needs a transaction. Use a SQL DB for tickets and spots.' }],
      questions: ['Which main classes or tables does your design have?', 'How do you stop two cars getting the same spot?', 'How would you add a new vehicle type or price rule?']
    },
    {
      title: 'Design a Movie Ticket Booking System', level: 'Medium', tags: ['Seat Locking', 'Transactions', 'Caching'],
      statement: 'Design a system where people browse shows, pick seats and pay, without two people ever booking the same seat.',
      functional: ['Browse movies, cinemas and show times.', 'See which seats are free right now.', 'Hold chosen seats for a few minutes during payment.', 'Confirm the booking and issue a ticket.'],
      nonFunctional: ['Correct: a seat is sold only once.', 'Low latency: seat maps load in under 150 ms.', 'Scalable: handle the rush when a big film opens.'],
      perDay: { reads: 100 * M, writes: 2 * M }, latency: 150,
      scale: ['Cinemas: 5,000', 'Seats are held for 8 minutes.'],
      wants: [
        { any: ['sql'], label: 'Bookings use a SQL database', tip: 'Selling a seat once needs a transaction. Use a SQL DB for bookings.' },
        { any: ['cache'], label: 'Browsing is served from a cache', tip: 'Connect a Cache for movies and show times, which rarely change.' }
      ],
      questions: ['How do you hold a seat while someone pays?', 'What happens if the payment fails or times out?', 'How do you handle thousands of people opening one show?']
    },
    {
      title: 'Design a Notification Service', level: 'Medium', tags: ['Queues', 'Workers', 'Retries'],
      statement: 'Design a service that other teams use to send emails, SMS and push notifications to users.',
      functional: ['Send a notification by email, SMS or push.', 'Respect each user’s choices.', 'Try again when a provider fails.', 'Show whether a notification was delivered.'],
      nonFunctional: ['Reliable: nothing is lost when a provider is down.', 'Scalable: handle large campaigns.', 'Fair: a campaign must not delay login codes.'],
      perDay: { reads: 10 * M, writes: 50 * M }, latency: 150,
      scale: ['Users: 30 million', 'Delivery logs are kept for 90 days.'],
      wants: [
        { any: ['queue'], label: 'Notifications wait in a queue', tip: 'Send each request to a Message Queue so nothing is lost when a provider is slow.' },
        { any: ['worker'], label: 'Workers do the sending', tip: 'Connect the queue to a Worker that talks to the providers.' }
      ],
      questions: ['How do you make sure nobody gets the same message twice?', 'How do login codes stay fast during a big campaign?', 'What do you do when a provider keeps failing?']
    }
  ]
};

export const PEAK = 2; // peak traffic, as a multiple of the average

/* Average requests per second */
export const perSecond = (p) => ({ r: p.perDay.reads / 86400, w: p.perDay.writes / 86400 });

const words = (n) => (n >= M ? `${n / M} million` : n.toLocaleString('en-US'));
const rate = (n) => Math.round(n / 86400).toLocaleString('en-US');
export const scaleLines = (p) => {
  const { reads, writes } = p.perDay;
  return [
    `Read requests: ${words(reads)} per day (~${rate(reads)}/sec average)`,
    `Write requests: ${words(writes)} per day (~${rate(writes)}/sec average)`,
    `Read:Write ratio: ${reads >= writes ? `${reads / writes}:1` : `1:${writes / reads}`}`,
    ...p.scale,
    `Peak traffic can reach approximately ${PEAK}x the average traffic.`
  ];
};
