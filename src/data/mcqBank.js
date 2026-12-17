/* ══════════════════════════════════════════════════════════════
   MCQ bank for Computer Fundamentals practice sets (DashboardMcq.jsx).
   Keyed by unit title. Each question: [question, [4 options], answer index, why].
   A set takes its unit's own questions first, then fills up to 10 from the
   subject's general pool, rotated by set number so sets differ.
   ══════════════════════════════════════════════════════════════ */

const UNIT = {
  /* ── Operating Systems ── */
  'Introduction to OS': [
    ['Which part of the OS stays in memory and talks directly to the hardware?', ['Shell', 'Kernel', 'Compiler', 'Loader'], 1, 'The kernel is the core of the OS. It manages CPU, memory and devices; the shell is only a user interface on top.'],
    ['A program asks the OS to read a file. What does it use?', ['An interrupt vector', 'A system call', 'A device driver directly', 'A page fault'], 1, 'User programs request OS services such as file I/O through system calls like read() and open().'],
    ['What triggers a switch from user mode to kernel mode?', ['A function call', 'A loop', 'A system call or interrupt', 'Declaring a variable'], 2, 'Only traps (system calls, exceptions) and interrupts move the CPU into kernel mode.'],
    ['Which of these is NOT a job of an operating system?', ['Process scheduling', 'Memory management', 'Compiling source code', 'File management'], 2, 'Compiling is done by a compiler, a user-level program. The OS manages processes, memory, files and devices.'],
    ['A bash terminal is an example of a…', ['Kernel', 'Shell', 'Bootloader', 'Firmware'], 1, 'A shell reads your commands and asks the kernel to run them.']
  ],
  'Process Management': [
    ['What do threads of the same process share?', ['Stack', 'Registers', 'Program counter', 'Heap and code'], 3, 'Threads share the code, data and heap of their process; each has its own stack, registers and program counter.'],
    ['Which scheduling algorithm can cause starvation of long jobs?', ['FCFS', 'Round Robin', 'Shortest Job First', 'None of these'], 2, 'SJF keeps picking short jobs, so a long job can wait forever if short ones keep arriving.'],
    ['Round Robin scheduling is mainly built for…', ['Batch systems', 'Time-sharing systems', 'Real-time hard deadlines', 'Single-task systems'], 1, 'Round Robin gives every process a fixed time slice in turn, which suits interactive, time-sharing systems.'],
    ['What is saved and restored during a context switch?', ['Only the program code', 'The process control block (registers, PC, state)', 'The whole hard disk', 'The page table of every process'], 1, 'The OS saves the running process state into its PCB and loads the next process state from its PCB.'],
    ['A process waiting for I/O to finish is in which state?', ['Running', 'Ready', 'Waiting (blocked)', 'Terminated'], 2, 'A process that cannot run until an event such as I/O completes is in the waiting or blocked state.'],
    ['With a very large time quantum, Round Robin behaves like…', ['SJF', 'FCFS', 'Priority scheduling', 'Multilevel queue'], 1, 'If the quantum is longer than every burst, each process runs to completion in arrival order, which is FCFS.']
  ],
  Synchronization: [
    ['What is a race condition?', ['Two processes running on different CPUs', 'Output depends on the timing of unsynchronised access to shared data', 'A process that never finishes', 'A deadlock between two threads'], 1, 'When threads read and write shared data without coordination, the result depends on who runs first.'],
    ['A binary semaphore is most similar to a…', ['Counting semaphore', 'Mutex lock', 'Monitor', 'Pipe'], 1, 'A binary semaphore only takes 0 or 1, so it can guard a critical section like a mutex.'],
    ['Which is NOT a requirement for a critical-section solution?', ['Mutual exclusion', 'Progress', 'Bounded waiting', 'Maximum CPU usage'], 3, 'A correct solution needs mutual exclusion, progress and bounded waiting. CPU usage is not one of them.'],
    ['In the producer-consumer problem, what does the "empty" semaphore count?', ['Filled slots', 'Free slots in the buffer', 'Number of producers', 'Number of consumers'], 1, 'Producers wait on "empty" (free slots) and consumers wait on "full" (filled slots).'],
    ['wait() (P) on a semaphore whose value is 0 will…', ['Increase it to 1', 'Block the calling process', 'Terminate the process', 'Do nothing'], 1, 'wait() decrements the value; if it cannot (value is 0), the caller blocks until another process signals.']
  ],
  Deadlocks: [
    ['Which is NOT one of the four necessary conditions for deadlock?', ['Mutual exclusion', 'Hold and wait', 'Preemption', 'Circular wait'], 2, 'The conditions are mutual exclusion, hold and wait, NO preemption, and circular wait.'],
    ["Banker's algorithm is used for deadlock…", ['Prevention', 'Avoidance', 'Detection', 'Recovery'], 1, "Banker's algorithm only grants a request if the system stays in a safe state, which is avoidance."],
    ['Ordering all resources and requesting them only in that order breaks which condition?', ['Mutual exclusion', 'Hold and wait', 'No preemption', 'Circular wait'], 3, 'If everyone requests resources in the same global order, a cycle of waiting cannot form.'],
    ['A cycle in a resource-allocation graph where every resource has one instance means…', ['Deadlock is possible but not certain', 'Deadlock exists', 'No deadlock', 'Starvation only'], 1, 'With single-instance resources, a cycle is both necessary and sufficient for deadlock.'],
    ['A "safe state" means…', ['No process holds any resource', 'There is an order in which every process can finish', 'Deadlock has already been detected', 'All resources are free'], 1, 'A state is safe if some sequence lets every process get what it needs and finish.']
  ],
  'Memory Management': [
    ['Paging removes which problem?', ['Internal fragmentation', 'External fragmentation', 'Thrashing', 'Page faults'], 1, 'Pages and frames are the same fixed size, so free memory never splits into unusable holes. Internal fragmentation can still happen in the last page.'],
    ["Belady's anomaly can occur with which page replacement algorithm?", ['LRU', 'Optimal', 'FIFO', 'All of them'], 2, 'With FIFO, adding more frames can sometimes cause more page faults. Stack algorithms like LRU and Optimal never do.'],
    ['What is thrashing?', ['A fast cache hit', 'The CPU spends most time swapping pages instead of executing', 'A segmentation fault', 'Compacting memory'], 1, 'When processes do not have enough frames, they keep faulting and the system spends its time paging.'],
    ['The TLB is a cache for…', ['Disk blocks', 'Page table entries', 'CPU instructions', 'File names'], 1, 'The translation lookaside buffer caches recent virtual-to-physical page translations.'],
    ['Virtual memory lets a process…', ['Run without a CPU', 'Use more memory than physically available', 'Skip the page table', 'Avoid all page faults'], 1, 'Only the needed pages sit in RAM; the rest stay on disk, so a process can be bigger than physical memory.']
  ],

  /* ── Computer Networks ── */
  'Network Models': [
    ['How many layers does the OSI model have?', ['4', '5', '7', '8'], 2, 'Physical, Data Link, Network, Transport, Session, Presentation and Application: seven layers.'],
    ['Routers work at which OSI layer?', ['Physical', 'Data Link', 'Network', 'Transport'], 2, 'Routers forward packets using IP addresses, which belong to the Network layer (layer 3).'],
    ['What is the data unit at the Transport layer called (for TCP)?', ['Frame', 'Packet', 'Segment', 'Bit'], 2, 'Transport layer: segment. Network: packet. Data Link: frame. Physical: bits.'],
    ['Which TCP/IP layer combines the OSI Session, Presentation and Application layers?', ['Transport', 'Internet', 'Application', 'Link'], 2, 'The TCP/IP Application layer covers what OSI splits into three upper layers.'],
    ['A switch forwards frames using…', ['IP addresses', 'MAC addresses', 'Port numbers', 'Domain names'], 1, 'Switches work at the Data Link layer and learn which MAC address sits on which port.']
  ],
  'Application Layer': [
    ['What does DNS do?', ['Assigns IP addresses', 'Turns domain names into IP addresses', 'Encrypts web traffic', 'Sends email'], 1, 'DNS resolves names like cipherschools.com into IP addresses.'],
    ['Which protocol gives a device its IP address automatically?', ['DNS', 'DHCP', 'ARP', 'FTP'], 1, 'DHCP leases an IP address, subnet mask, gateway and DNS server to a joining device.'],
    ['HTTPS uses which port by default?', ['80', '21', '443', '25'], 2, 'HTTP uses 80, HTTPS 443, FTP 21 and SMTP 25.'],
    ['Which protocol sends email between mail servers?', ['POP3', 'IMAP', 'SMTP', 'HTTP'], 2, 'SMTP pushes mail; POP3 and IMAP are used by clients to fetch it.'],
    ['HTTP is called stateless because…', ['It has no headers', 'Each request is independent; the server keeps no memory of earlier ones', 'It cannot use cookies', 'It runs over UDP'], 1, 'Every HTTP request stands alone. Cookies and sessions are added on top to remember users.']
  ],
  'Transport Layer': [
    ['Which is true of UDP?', ['Connection-oriented and reliable', 'Connectionless with no delivery guarantee', 'Uses a 3-way handshake', 'Guarantees ordering'], 1, 'UDP just sends datagrams: no connection, no retransmission, no ordering.'],
    ['TCP connection setup uses…', ['A 2-way handshake', 'A 3-way handshake (SYN, SYN-ACK, ACK)', 'A 4-way handshake', 'No handshake'], 1, 'Client sends SYN, server replies SYN-ACK, client sends ACK.'],
    ['Which suits a live video call better?', ['TCP, because it is reliable', 'UDP, because late data is useless and low delay matters', 'FTP', 'SMTP'], 1, 'Retransmitting an old video frame does not help; UDP keeps latency low.'],
    ['TCP flow control stops the sender from…', ['Using the wrong port', 'Overwhelming the receiver', 'Losing the connection', 'Choosing a route'], 1, "The receiver advertises a window, and the sender never sends more than that window."],
    ['Slow start is part of TCP…', ['Flow control', 'Congestion control', 'Error detection', 'Connection teardown'], 1, 'Slow start grows the congestion window step by step to find how much the network can carry.']
  ],
  'Network Layer': [
    ['How many usable host addresses are in a /24 subnet?', ['256', '255', '254', '252'], 2, '2^8 = 256 addresses, minus the network and broadcast addresses, gives 254.'],
    ['Which is a private IPv4 address?', ['8.8.8.8', '192.168.1.10', '172.32.0.1', '11.0.0.1'], 1, 'Private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.'],
    ['ARP maps…', ['Domain names to IP', 'IP addresses to MAC addresses', 'MAC to port numbers', 'Ports to processes'], 1, 'ARP finds the MAC address that belongs to an IP address on the local network.'],
    ['An IPv6 address is how many bits long?', ['32', '64', '128', '256'], 2, 'IPv4 is 32 bits; IPv6 is 128 bits.'],
    ['Which routing protocol uses distance vectors?', ['OSPF', 'RIP', 'BGP-LS', 'IS-IS'], 1, 'RIP shares distance vectors (hop counts) with neighbours; OSPF is link-state.']
  ],

  /* ── DBMS ── */
  Foundations: [
    ['Which key uniquely identifies a row and cannot be NULL?', ['Foreign key', 'Primary key', 'Candidate key that allows NULL', 'Composite attribute'], 1, 'A primary key is unique and NOT NULL. A table has exactly one.'],
    ['A foreign key…', ['Must be unique in its own table', 'Refers to a primary or unique key of another table', 'Cannot repeat', 'Is always numeric'], 1, 'A foreign key points to a key in another table to link the two.'],
    ['In an ER diagram, a diamond shows a…', ['Entity', 'Attribute', 'Relationship', 'Weak key'], 2, 'Rectangles are entities, ovals are attributes, diamonds are relationships.'],
    ['A minimal super key is called a…', ['Foreign key', 'Candidate key', 'Composite key', 'Alternate attribute'], 1, 'A candidate key is a super key with no extra attributes; one candidate key becomes the primary key.'],
    ['Which is an advantage of a DBMS over a file system?', ['More data redundancy', 'No concurrency control', 'Less redundancy and better integrity', 'No need for queries'], 2, 'A DBMS reduces duplication and enforces constraints, transactions and concurrent access.']
  ],
  SQL: [
    ['Which command removes all rows but keeps the table structure, and cannot use WHERE?', ['DELETE', 'DROP', 'TRUNCATE', 'REMOVE'], 2, 'TRUNCATE empties the whole table; DELETE can filter with WHERE; DROP removes the table itself.'],
    ['Which clause filters groups after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters rows before grouping; HAVING filters groups after aggregation.'],
    ['A LEFT JOIN returns…', ['Only matching rows', 'All rows from the left table, with NULLs where the right has no match', 'All rows from both tables', 'Only non-matching rows'], 1, 'Every left row appears; right-side columns are NULL when nothing matches.'],
    ['Which is a DDL command?', ['SELECT', 'INSERT', 'ALTER', 'UPDATE'], 2, 'DDL (CREATE, ALTER, DROP, TRUNCATE) changes structure; DML changes data.'],
    ['COUNT(column) differs from COUNT(*) because it…', ['Counts only distinct values', 'Skips NULLs in that column', 'Counts columns', 'Is faster always'], 1, 'COUNT(*) counts every row; COUNT(col) ignores rows where col is NULL.'],
    ['An index mainly speeds up…', ['INSERT', 'Reads that filter or sort on the indexed column', 'Table creation', 'Backups'], 1, 'Indexes make lookups faster but add a little cost to every write.']
  ],
  Normalization: [
    ['A table is in 1NF when…', ['It has a primary key only', 'Every column holds atomic (single) values', 'It has no transitive dependency', 'Every determinant is a key'], 1, '1NF means no repeating groups or multi-valued cells.'],
    ['2NF removes…', ['Transitive dependencies', 'Partial dependencies on part of a composite key', 'Multivalued dependencies', 'All redundancy'], 1, 'In 2NF, every non-key column depends on the whole key, not just part of it.'],
    ['3NF removes…', ['Partial dependencies', 'Transitive dependencies of non-key columns on other non-key columns', 'Atomic values', 'Foreign keys'], 1, 'In 3NF, non-key columns depend only on the key, not on other non-key columns.'],
    ['BCNF requires that for every dependency X → Y…', ['Y is a key', 'X is a super key', 'X is a foreign key', 'Y is atomic'], 1, 'BCNF is stricter than 3NF: every determinant must be a super key.'],
    ['Why normalise a database?', ['To add duplicate data', 'To reduce redundancy and update anomalies', 'To make every query faster', 'To remove all joins'], 1, 'Normalisation avoids insert, update and delete anomalies caused by duplication.']
  ],
  Transactions: [
    ['The "A" in ACID stands for…', ['Availability', 'Atomicity', 'Accuracy', 'Authorisation'], 1, 'Atomicity: a transaction happens completely or not at all.'],
    ['Which property keeps committed data safe even after a crash?', ['Atomicity', 'Consistency', 'Isolation', 'Durability'], 3, 'Durability means once committed, changes survive failures.'],
    ['A dirty read means reading…', ['Deleted rows', 'Data written by a transaction that has not committed yet', 'Data from an index', 'Old backups'], 1, 'If that transaction rolls back, you read data that never really existed.'],
    ['Two-phase locking (2PL) guarantees…', ['No deadlocks', 'Conflict serializability', 'No rollbacks', 'Maximum speed'], 1, 'With growing and shrinking phases, 2PL schedules are conflict serializable, though deadlocks can still occur.'],
    ['Which isolation level prevents dirty, non-repeatable and phantom reads?', ['Read uncommitted', 'Read committed', 'Repeatable read', 'Serializable'], 3, 'Serializable is the strictest level and prevents all three.']
  ],

  /* ── OOPs ── */
  'OOP Pillars': [
    ['Which are the four pillars of OOP?', ['Class, object, method, variable', 'Encapsulation, abstraction, inheritance, polymorphism', 'Compile, link, load, run', 'Stack, heap, queue, tree'], 1, 'Encapsulation, abstraction, inheritance and polymorphism.'],
    ['Making fields private and exposing getters and setters is…', ['Inheritance', 'Encapsulation', 'Polymorphism', 'Overloading'], 1, 'Encapsulation hides internal state and controls access to it.'],
    ['Method overriding is an example of…', ['Compile-time polymorphism', 'Runtime polymorphism', 'Encapsulation', 'Abstraction only'], 1, 'Which overridden method runs is decided at runtime from the object type.'],
    ['Method overloading means…', ['Same name, different parameter lists in one class', 'A child redefines a parent method', 'Two classes with the same name', 'Calling a method too often'], 0, 'Overloading is resolved at compile time by the parameter list.'],
    ['Which keyword lets a Java class inherit from another class?', ['implements', 'extends', 'inherits', 'super'], 1, 'Classes use extends; interfaces are implemented with implements.'],
    ['An abstract class…', ['Can be instantiated directly', 'Cannot be instantiated and may have abstract methods', 'Must have only abstract methods', 'Cannot have a constructor'], 1, 'You subclass an abstract class; it can mix abstract and concrete methods and still have constructors.']
  ],
  'Language Internals': [
    ['Where are objects created with new stored in Java?', ['Stack', 'Heap', 'Register', 'Code segment'], 1, 'Objects live on the heap; local variables and references live on the stack.'],
    ['A StackOverflowError usually comes from…', ['Too many objects', 'Recursion that never stops', 'A missing import', 'A null pointer'], 1, 'Each call adds a stack frame; endless recursion fills the stack.'],
    ['The "S" in SOLID stands for…', ['Substitution', 'Single responsibility', 'Static typing', 'Separation of layers'], 1, 'Single responsibility: a class should have one reason to change.'],
    ['Which SOLID principle says subclasses must be usable in place of their parent?', ['Open/closed', 'Liskov substitution', 'Interface segregation', 'Dependency inversion'], 1, 'Liskov substitution: code using the parent must still work with any subclass.'],
    ['A finally block runs…', ['Only if an exception is thrown', 'Only if no exception is thrown', 'Whether or not an exception is thrown', 'Never with return'], 2, 'finally always runs after try/catch, which is why it is used for cleanup.']
  ]
};

// General questions per subject, used to fill a set up to 10
const POOL = {
  'operating-system': [
    ['Which scheduling algorithm is non-preemptive by nature?', ['Round Robin', 'FCFS', 'SRTF', 'Multilevel feedback queue'], 1, 'FCFS runs each process until it finishes or blocks.'],
    ['fork() in Unix creates…', ['A new thread', 'A child process that is a copy of the parent', 'A new file', 'A socket'], 1, 'fork() duplicates the calling process; both continue from the same point.'],
    ['A zombie process is one that…', ['Uses 100% CPU', 'Has finished but its parent has not read its exit status', 'Has no parent', 'Is waiting for I/O'], 1, 'Its entry stays in the process table until the parent calls wait().'],
    ['Demand paging loads a page…', ['At program start', 'Only when it is first accessed', 'Every second', 'Never'], 1, 'Pages are brought in on a page fault, when the program first touches them.'],
    ['Which is the fastest memory?', ['RAM', 'SSD', 'CPU registers', 'L3 cache'], 2, 'Registers sit inside the CPU and are faster than any cache or RAM.']
  ],
  'computer-networks': [
    ['Which device connects different networks?', ['Hub', 'Switch', 'Router', 'Repeater'], 2, 'Routers move packets between networks; switches work inside one network.'],
    ['ping uses which protocol?', ['TCP', 'UDP', 'ICMP', 'HTTP'], 2, 'ping sends ICMP echo requests and waits for echo replies.'],
    ['NAT lets…', ['One public IP serve many private devices', 'Two switches talk', 'DNS resolve faster', 'TCP skip the handshake'], 0, 'NAT rewrites private addresses to a shared public address at the router.'],
    ['Which layer handles encryption in the OSI model?', ['Session', 'Presentation', 'Network', 'Physical'], 1, 'The Presentation layer handles formatting, encryption and compression.'],
    ['A MAC address is how many bits?', ['32', '48', '64', '128'], 1, 'MAC addresses are 48 bits, usually written as six hex pairs.']
  ],
  'database-management-system': [
    ['Which SQL keyword removes duplicate rows from a result?', ['UNIQUE', 'DISTINCT', 'DIFFERENT', 'ONLY'], 1, 'SELECT DISTINCT returns each row only once.'],
    ['A view is…', ['A physical copy of a table', 'A saved query that acts like a virtual table', 'An index type', 'A backup'], 1, 'A view stores the query, not the data (unless it is materialised).'],
    ['Which join returns the Cartesian product?', ['INNER JOIN', 'CROSS JOIN', 'LEFT JOIN', 'SELF JOIN'], 1, 'CROSS JOIN pairs every row of one table with every row of the other.'],
    ['ROLLBACK does what?', ['Saves changes', 'Undoes changes since the last commit', 'Deletes the table', 'Creates a savepoint'], 1, 'ROLLBACK cancels the uncommitted work of the current transaction.'],
    ['A weak entity…', ['Has its own primary key', 'Depends on another entity for identification', 'Has no attributes', 'Cannot have relationships'], 1, 'A weak entity is identified through its owner entity plus a partial key.']
  ],
  'oops-programming-language': [
    ['An interface in Java (before Java 8) can contain…', ['Only abstract methods and constants', 'Constructors', 'Private fields', 'Instance variables'], 0, 'Classic interfaces only declare abstract methods and constant fields.'],
    ['super() in a constructor calls…', ['The child constructor', 'The parent class constructor', 'A static method', 'The garbage collector'], 1, 'super() runs the parent constructor first.'],
    ['Which is NOT a type of inheritance supported by Java classes?', ['Single', 'Multilevel', 'Hierarchical', 'Multiple'], 3, 'Java classes cannot extend two classes; multiple inheritance is done with interfaces.'],
    ['A static method belongs to…', ['Each object', 'The class itself', 'The heap only', 'The parent object'], 1, 'Static members are shared by the class and called without an object.'],
    ['Garbage collection frees…', ['Stack frames', 'Heap objects with no live references', 'All variables', 'Files on disk'], 1, 'The GC reclaims objects nothing can reach any more.']
  ]
};

/* The 10 questions of one set: { id, q, options, answer, why } */
export const mcqSet = (subjectId, unitTitle, setIndex = 0, size = 10) => {
  const own = UNIT[unitTitle] || [];
  const pool = POOL[subjectId] || Object.values(POOL).flat();
  // rotate so set 2 starts somewhere else and pulls different pool questions
  const shift = (a, n) => (a.length ? a.map((_, i) => a[(i + n) % a.length]) : a);
  const picked = [...shift(own, setIndex * 2), ...shift(pool, setIndex * 3)].slice(0, size);
  return picked.map(([q, options, answer, why], i) => ({ id: `${setIndex}-${i}`, q, options, answer, why }));
};
