import { Blog, Comment, Event, BlogFilters } from './BlogTypes';

// Enhanced mock data with realistic content
export const generateMockBlogs = (): Blog[] => {
  const authors = [
    { id: '1', name: 'Sarah Chen', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', email: 'sarah.chen@techcorp.com' },
    { id: '2', name: 'Marcus Rodriguez', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', email: 'm.rodriguez@innovate.com' },
    { id: '3', name: 'Priya Patel', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face', email: 'priya.patel@startup.io' },
    { id: '4', name: 'David Kim', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face', email: 'david.kim@venture.com' },
    { id: '5', name: 'Emily Watson', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', email: 'emily.watson@techhub.com' },
    { id: '6', name: 'Alex Thompson', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face', email: 'alex.thompson@innovate.com' },
    { id: '7', name: 'Zara Ahmed', avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop&crop=face', email: 'zara.ahmed@startup.io' },
    { id: '8', name: 'James Wilson', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face', email: 'james.wilson@techcorp.com' }
  ];

  const blogImages = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&h=400&fit=crop'
  ];

  const blogs: Blog[] = [
    {
      id: '1',
      title: 'The Future of AI in Healthcare: Revolutionizing Patient Care',
      content: 'Artificial Intelligence is transforming healthcare in unprecedented ways. From diagnostic imaging to personalized treatment plans, AI algorithms are helping doctors make more accurate decisions faster than ever before. Recent breakthroughs in machine learning have enabled early detection of diseases like cancer, diabetes, and heart conditions with remarkable accuracy. The integration of AI-powered wearable devices is also revolutionizing preventive care, allowing continuous monitoring of vital signs and early intervention when needed. However, challenges remain in data privacy, regulatory compliance, and ensuring AI systems are transparent and explainable. As we move forward, the collaboration between healthcare professionals and AI systems will be crucial for maximizing benefits while maintaining the human touch that patients value.',
      excerpt: 'Exploring how artificial intelligence is transforming healthcare delivery, from diagnostics to personalized treatment plans.',
      author: authors[0],
      images: [blogImages[0], blogImages[1]],
      tags: ['AI', 'Healthcare', 'Technology', 'Innovation'],
      likes: 342,
      comments: 89,
      shares: 156,
      isLiked: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
    },
    {
      id: '2',
      title: 'Building a Successful Startup: Lessons from Silicon Valley',
      content: 'Starting a company is one of the most challenging yet rewarding experiences an entrepreneur can have. Based on interviews with 50+ successful founders, this article shares key insights into what makes startups succeed. The first crucial lesson is validating your idea before building. Many founders spend months developing products without confirming market demand. Customer interviews, surveys, and MVP testing can save significant time and resources. Another critical factor is building the right team. Skills are important, but cultural fit and shared vision are even more crucial for long-term success. Funding strategy also plays a vital role - bootstrapping can give you more control, while venture capital can accelerate growth but comes with different expectations. The most successful founders emphasize the importance of staying focused on core metrics and being willing to pivot when necessary.',
      excerpt: 'Key insights and strategies for building a successful startup, based on real experiences from Silicon Valley founders.',
      author: authors[1],
      images: [blogImages[2]],
      tags: ['Startup', 'Entrepreneurship', 'Business', 'Leadership'],
      likes: 289,
      comments: 67,
      shares: 98,
      isLiked: true,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
    },
    {
      id: '3',
      title: 'Sustainable Business Practices: Profit with Purpose',
      content: 'Sustainability is no longer just a buzzword - it\'s becoming a business imperative. Companies that integrate environmental and social responsibility into their operations are seeing improved financial performance, enhanced brand reputation, and increased customer loyalty. The key is to view sustainability not as a cost center but as an innovation driver. For example, reducing waste often leads to process improvements that save money. Renewable energy investments can provide long-term cost stability. Sustainable supply chains can reduce risks and improve resilience. Employee engagement also increases when companies demonstrate genuine commitment to positive social impact. The most successful sustainable businesses measure and report their impact transparently, allowing stakeholders to see progress and hold them accountable.',
      excerpt: 'How businesses can achieve profitability while making positive environmental and social impact.',
      author: authors[2],
      images: [blogImages[3], blogImages[4]],
      tags: ['Sustainability', 'Business', 'Environment', 'Corporate Social Responsibility'],
      likes: 198,
      comments: 45,
      shares: 87,
      isLiked: false,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
    },
    {
      id: '4',
      title: 'Digital Transformation in Traditional Industries',
      content: 'Traditional industries like manufacturing, agriculture, and retail are undergoing massive digital transformations. The integration of IoT sensors, cloud computing, and data analytics is creating unprecedented opportunities for efficiency and innovation. In manufacturing, smart factories are using real-time data to optimize production schedules, predict maintenance needs, and reduce downtime. Agriculture is leveraging precision farming technologies to increase yields while reducing resource consumption. Retail is combining online and offline experiences through omnichannel strategies. The key to successful digital transformation is not just adopting new technologies, but fundamentally rethinking business models and processes. Companies that succeed often start with pilot projects, learn from them, and then scale successful initiatives across the organization.',
      excerpt: 'How traditional industries are leveraging digital technologies to transform their operations and business models.',
      author: authors[3],
      images: [blogImages[5]],
      tags: ['Digital Transformation', 'Technology', 'Innovation', 'Industry 4.0'],
      likes: 267,
      comments: 78,
      shares: 134,
      isLiked: false,
      createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 hours ago
      updatedAt: new Date(Date.now() - 18 * 60 * 60 * 1000)
    },
    {
      id: '5',
      title: 'Remote Work Revolution: Building Effective Virtual Teams',
      content: 'The shift to remote work has fundamentally changed how we think about team collaboration and productivity. While remote work offers flexibility and work-life balance benefits, it also presents unique challenges in communication, team building, and maintaining company culture. Successful remote teams establish clear communication protocols, use the right collaboration tools, and create opportunities for informal interactions. Regular video calls, virtual team building activities, and asynchronous communication methods help maintain team cohesion. Leaders must also adapt their management styles to focus on outcomes rather than hours worked. The future of work will likely be hybrid, combining the best of remote and in-office experiences. Companies that invest in remote work infrastructure and training will have a competitive advantage in attracting and retaining top talent.',
      excerpt: 'Strategies for building and managing effective remote teams in the post-pandemic workplace.',
      author: authors[4],
      images: [blogImages[6], blogImages[7]],
      tags: ['Remote Work', 'Leadership', 'Team Building', 'Workplace'],
      likes: 423,
      comments: 112,
      shares: 189,
      isLiked: true,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    },
    {
      id: '6',
      title: 'Cybersecurity in the Age of IoT: Protecting Connected Devices',
      content: 'The Internet of Things (IoT) has created a vast network of connected devices, from smart home appliances to industrial sensors. While this connectivity brings convenience and efficiency, it also creates new security vulnerabilities. Many IoT devices lack basic security features, making them easy targets for cyberattacks. The consequences can range from privacy breaches to large-scale infrastructure attacks. Organizations must implement comprehensive security strategies that include device authentication, encrypted communications, regular security updates, and network segmentation. Consumers should also be educated about IoT security best practices, such as changing default passwords and keeping devices updated. As IoT adoption continues to grow, security must be built into devices from the ground up, not added as an afterthought.',
      excerpt: 'Understanding the security challenges and solutions for the growing Internet of Things ecosystem.',
      author: authors[5],
      images: [blogImages[8]],
      tags: ['Cybersecurity', 'IoT', 'Security', 'Technology'],
      likes: 156,
      comments: 34,
      shares: 67,
      isLiked: false,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    },
    {
      id: '7',
      title: 'The Rise of Fintech: Disrupting Traditional Banking',
      content: 'Financial technology companies are revolutionizing how we manage money, invest, and access financial services. From mobile banking apps to cryptocurrency platforms, fintech is making financial services more accessible, affordable, and user-friendly. Traditional banks are responding by investing in digital transformation and partnering with fintech startups. The most successful fintech companies focus on solving real customer problems rather than just digitizing existing services. Mobile-first design, transparent pricing, and personalized financial advice are key differentiators. However, fintech also faces challenges in regulation, security, and building customer trust. The future of finance will likely be a hybrid model where traditional institutions and fintech companies collaborate to provide the best possible customer experience.',
      excerpt: 'How financial technology is transforming banking and financial services for the digital age.',
      author: authors[6],
      images: [blogImages[9], blogImages[0]],
      tags: ['Fintech', 'Banking', 'Technology', 'Finance'],
      likes: 298,
      comments: 89,
      shares: 145,
      isLiked: false,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    },
    {
      id: '8',
      title: 'Data Privacy in the Digital Economy: Balancing Innovation and Protection',
      content: 'As data becomes the new currency of the digital economy, protecting individual privacy while enabling innovation has become a critical challenge. Companies collect vast amounts of personal data to improve services and create personalized experiences, but this raises concerns about data misuse and privacy violations. Regulations like GDPR and CCPA have established frameworks for data protection, but enforcement and compliance remain challenging. Organizations must implement privacy-by-design principles, giving users control over their data and being transparent about how it\'s used. Consumers also need to be more aware of their digital footprint and the value of their personal information. The future of data privacy will require collaboration between governments, businesses, and individuals to create a framework that protects rights while enabling beneficial uses of data.',
      excerpt: 'Navigating the complex landscape of data privacy in an increasingly connected world.',
      author: authors[7],
      images: [blogImages[1], blogImages[2]],
      tags: ['Data Privacy', 'GDPR', 'Technology', 'Regulation'],
      likes: 187,
      comments: 56,
      shares: 78,
      isLiked: false,
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
    },
    {
      id: '9',
      title: 'The Future of E-commerce: AI-Powered Personalization',
      content: 'E-commerce is evolving beyond simple online shopping to become a highly personalized, AI-driven experience. Machine learning algorithms analyze customer behavior, preferences, and purchase history to provide tailored product recommendations, personalized pricing, and customized shopping experiences. Virtual try-on technologies are revolutionizing fashion and beauty retail, while augmented reality is enhancing furniture and home goods shopping. Voice commerce and social commerce are creating new shopping channels. The most successful e-commerce companies are those that seamlessly integrate online and offline experiences, providing customers with multiple touchpoints and consistent service quality. As AI technology advances, we can expect even more sophisticated personalization that anticipates customer needs before they express them.',
      excerpt: 'How artificial intelligence is transforming online shopping into personalized, predictive experiences.',
      author: authors[0],
      images: [blogImages[3]],
      tags: ['E-commerce', 'AI', 'Personalization', 'Retail'],
      likes: 234,
      comments: 67,
      shares: 98,
      isLiked: true,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    },
    {
      id: '10',
      title: 'Blockchain Beyond Cryptocurrency: Real-World Applications',
      content: 'While blockchain is most commonly associated with cryptocurrencies, its potential applications extend far beyond digital money. Supply chain management, digital identity verification, voting systems, and intellectual property protection are just a few areas where blockchain technology is showing promise. The key benefits include transparency, immutability, and decentralization. However, blockchain also faces challenges in scalability, energy consumption, and regulatory uncertainty. The most successful blockchain applications focus on solving specific problems rather than using technology for its own sake. As the technology matures and these challenges are addressed, we can expect to see blockchain become a fundamental infrastructure for many industries.',
      excerpt: 'Exploring practical applications of blockchain technology beyond digital currencies.',
      author: authors[1],
      images: [blogImages[4], blogImages[5]],
      tags: ['Blockchain', 'Technology', 'Innovation', 'Cryptocurrency'],
      likes: 312,
      comments: 89,
      shares: 167,
      isLiked: false,
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
      updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
    },
    {
      id: '11',
      title: 'Mental Health in the Workplace: Creating Supportive Environments',
      content: 'Mental health awareness in the workplace has gained significant attention in recent years, especially following the pandemic. Companies are recognizing that employee well-being directly impacts productivity, retention, and company culture. Creating supportive environments involves destigmatizing mental health discussions, providing access to counseling services, and implementing flexible work policies. Leaders play a crucial role in modeling healthy behaviors and creating safe spaces for open dialogue. Regular check-ins, mental health days, and wellness programs can help prevent burnout and promote work-life balance. The most successful organizations view mental health support as an investment in their workforce rather than a cost. As awareness grows, we can expect more comprehensive approaches to workplace mental health.',
      excerpt: 'Strategies for promoting mental health and well-being in professional environments.',
      author: authors[2],
      images: [blogImages[6]],
      tags: ['Mental Health', 'Workplace', 'Wellness', 'Leadership'],
      likes: 276,
      comments: 78,
      shares: 134,
      isLiked: false,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    },
    {
      id: '12',
      title: 'The Gig Economy: Opportunities and Challenges for Modern Workers',
      content: 'The gig economy has transformed how people work, offering flexibility and autonomy but also presenting new challenges in job security and benefits. Platforms like Uber, Airbnb, and freelance marketplaces have created new income opportunities for millions of people worldwide. However, gig workers often lack traditional employment benefits like health insurance, retirement plans, and paid time off. The regulatory landscape is evolving as governments grapple with how to classify and protect gig workers. Some companies are voluntarily providing benefits, while others are being required to do so by new laws. The future of work will likely include a mix of traditional employment and gig work, with workers choosing the arrangement that best fits their lifestyle and financial needs.',
      excerpt: 'Understanding the evolving landscape of gig work and its implications for workers and society.',
      author: authors[3],
      images: [blogImages[7], blogImages[8]],
      tags: ['Gig Economy', 'Work', 'Employment', 'Technology'],
      likes: 198,
      comments: 56,
      shares: 89,
      isLiked: true,
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
      updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000)
    },
    {
      id: '13',
      title: 'Climate Tech: Innovations for a Sustainable Future',
      content: 'Climate technology is emerging as one of the most important sectors for addressing global environmental challenges. From renewable energy systems to carbon capture technologies, climate tech companies are developing solutions to reduce greenhouse gas emissions and adapt to climate change. Investment in this sector has grown dramatically, with venture capital firms recognizing both the environmental and financial potential. The most promising technologies include advanced battery storage, hydrogen fuel cells, and sustainable agriculture solutions. However, scaling these technologies requires significant capital, supportive policies, and public acceptance. Governments are increasingly providing incentives and funding for climate tech development. The transition to a sustainable economy will create new industries and job opportunities while addressing one of humanity\'s greatest challenges.',
      excerpt: 'Exploring innovative technologies and solutions for addressing climate change and building a sustainable future.',
      author: authors[4],
      images: [blogImages[9], blogImages[0]],
      tags: ['Climate Tech', 'Sustainability', 'Environment', 'Innovation'],
      likes: 345,
      comments: 98,
      shares: 178,
      isLiked: false,
      createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), // 9 days ago
      updatedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000)
    },
    {
      id: '14',
      title: 'Digital Marketing in 2024: Trends and Strategies',
      content: 'Digital marketing continues to evolve rapidly, with new technologies and platforms constantly emerging. Video content, especially short-form videos on platforms like TikTok and Instagram Reels, is dominating social media engagement. AI-powered marketing tools are enabling more sophisticated targeting and personalization. Voice search optimization is becoming crucial as smart speakers and voice assistants gain popularity. Privacy regulations are changing how companies collect and use customer data, requiring more transparent and consent-based approaches. The most successful marketers are those who adapt quickly to new trends while maintaining focus on core principles like understanding customer needs and providing value. The future of digital marketing will be increasingly automated, personalized, and privacy-conscious.',
      excerpt: 'Key trends and strategies for effective digital marketing in the current landscape.',
      author: authors[5],
      images: [blogImages[1]],
      tags: ['Digital Marketing', 'Social Media', 'AI', 'Strategy'],
      likes: 267,
      comments: 78,
      shares: 145,
      isLiked: false,
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
    },
    {
      id: '15',
      title: 'The Future of Education: Technology-Enhanced Learning',
      content: 'Education is undergoing a digital transformation that is making learning more accessible, personalized, and engaging. Online platforms, virtual reality, and artificial intelligence are creating new possibilities for how we teach and learn. Personalized learning algorithms can adapt to individual student needs, while virtual reality can provide immersive educational experiences. However, technology should enhance rather than replace human interaction in education. The most effective digital learning environments combine technology with strong pedagogical principles and human guidance. Accessibility is also crucial - ensuring that digital education tools are available to students regardless of their socioeconomic background. As technology advances, we can expect education to become more flexible, personalized, and effective.',
      excerpt: 'How technology is transforming education and creating new opportunities for learners worldwide.',
      author: authors[6],
      images: [blogImages[2], blogImages[3]],
      tags: ['Education', 'Technology', 'Learning', 'Innovation'],
      likes: 189,
      comments: 45,
      shares: 78,
      isLiked: true,
      createdAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), // 11 days ago
      updatedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000)
    },
    {
      id: '16',
      title: 'Supply Chain Innovation: Building Resilient Networks',
      content: 'Recent global disruptions have highlighted the importance of building resilient and flexible supply chains. Companies are rethinking their sourcing strategies, moving from just-in-time to just-in-case approaches. Digital technologies like blockchain, IoT sensors, and AI analytics are providing better visibility and control over supply chain operations. Diversifying suppliers and building local manufacturing capabilities can reduce risks from global disruptions. The most innovative companies are also considering environmental and social factors in their supply chain decisions, recognizing that sustainability and resilience often go hand in hand. As supply chains become more complex and interconnected, the ability to adapt quickly to changing conditions will be a key competitive advantage.',
      excerpt: 'Strategies for building resilient and innovative supply chains in an uncertain world.',
      author: authors[7],
      images: [blogImages[4]],
      tags: ['Supply Chain', 'Innovation', 'Resilience', 'Technology'],
      likes: 234,
      comments: 67,
      shares: 98,
      isLiked: false,
      createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), // 12 days ago
      updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
    },
    {
      id: '17',
      title: 'Customer Experience Design: Creating Memorable Interactions',
      content: 'Customer experience has become a key differentiator in today\'s competitive marketplace. Companies that excel at CX design understand that every touchpoint matters, from initial awareness to post-purchase support. The best CX strategies are built on deep customer research and continuous feedback loops. Digital tools like customer journey mapping and sentiment analysis help identify pain points and opportunities for improvement. Personalization is crucial - customers expect experiences tailored to their preferences and history. However, personalization must be balanced with privacy concerns and ethical considerations. The most successful companies view customer experience as a continuous improvement process rather than a one-time project.',
      excerpt: 'Principles and strategies for designing exceptional customer experiences that drive loyalty and growth.',
      author: authors[0],
      images: [blogImages[5], blogImages[6]],
      tags: ['Customer Experience', 'Design', 'UX', 'Business'],
      likes: 298,
      comments: 89,
      shares: 156,
      isLiked: false,
      createdAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000), // 13 days ago
      updatedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000)
    },
    {
      id: '18',
      title: 'The Future of Work: Automation and Human Collaboration',
      content: 'Automation and artificial intelligence are transforming the workplace, but the future is not about machines replacing humans - it\'s about humans and machines working together. The most successful organizations are those that identify which tasks can be automated and which require human creativity, judgment, and emotional intelligence. Upskilling and reskilling programs are essential for helping workers adapt to new roles and responsibilities. The nature of work is changing, with more emphasis on problem-solving, creativity, and interpersonal skills. Companies must also consider the ethical implications of automation decisions and ensure that technology serves human needs rather than the other way around.',
      excerpt: 'How automation and AI are reshaping work and creating new opportunities for human-machine collaboration.',
      author: authors[1],
      images: [blogImages[7]],
      tags: ['Automation', 'AI', 'Future of Work', 'Technology'],
      likes: 267,
      comments: 78,
      shares: 134,
      isLiked: true,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
      updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    },
    {
      id: '19',
      title: 'Innovation Management: Fostering Creativity in Organizations',
      content: 'Innovation is not just about having good ideas - it\'s about systematically managing the process of turning ideas into valuable products and services. Successful innovation management involves creating the right organizational culture, processes, and incentives. Companies that excel at innovation often have dedicated innovation teams, clear processes for idea evaluation, and mechanisms for rapid prototyping and testing. They also create environments where failure is seen as a learning opportunity rather than a reason for punishment. The most innovative organizations balance exploration of new opportunities with exploitation of existing capabilities. They also recognize that innovation can come from anywhere in the organization, not just from designated innovation teams.',
      excerpt: 'Strategies for building innovation capabilities and fostering creative thinking in organizations.',
      author: authors[2],
      images: [blogImages[8], blogImages[9]],
      tags: ['Innovation', 'Management', 'Creativity', 'Leadership'],
      likes: 198,
      comments: 56,
      shares: 89,
      isLiked: false,
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
    },
    {
      id: '20',
      title: 'Building High-Performance Teams: Lessons from Sports and Business',
      content: 'High-performance teams share common characteristics regardless of whether they\'re in sports, business, or other fields. They have clear goals, strong communication, and a culture of continuous improvement. The best teams also have diverse perspectives and complementary skills, allowing them to tackle complex challenges from multiple angles. Leadership is crucial - effective team leaders create psychological safety, provide clear direction, and remove obstacles that prevent team success. Regular feedback and reflection help teams identify areas for improvement and celebrate successes. The most successful teams also have strong relationships and trust among members, which enables them to have difficult conversations and make tough decisions together.',
      excerpt: 'Key principles for building and leading high-performance teams in any field.',
      author: authors[3],
      images: [blogImages[0], blogImages[1]],
      tags: ['Team Building', 'Leadership', 'Performance', 'Management'],
      likes: 312,
      comments: 98,
      shares: 167,
      isLiked: false,
      createdAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000), // 16 days ago
      updatedAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000)
    }
  ];

  return blogs;
};

export const generateMockEvents = (): Event[] => {
  const events: Event[] = [
    {
      id: '1',
      title: 'Alumni Networking Mixer',
      type: 'Networking',
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      time: '6:00 PM - 9:00 PM',
      location: 'Downtown Conference Center',
      attendees: 45,
      maxAttendees: 100,
      description: 'Connect with fellow alumni in a relaxed social setting',
      isRegistered: false
    },
    {
      id: '2',
      title: 'Tech Industry Panel Discussion',
      type: 'Panel',
      date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      time: '2:00 PM - 4:00 PM',
      location: 'Virtual Event',
      attendees: 120,
      maxAttendees: 200,
      description: 'Join industry experts for an insightful discussion on current trends',
      isRegistered: false
    },
    {
      id: '3',
      title: 'Career Development Workshop',
      type: 'Workshop',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      time: '10:00 AM - 12:00 PM',
      location: 'University Campus',
      attendees: 28,
      maxAttendees: 50,
      description: 'Interactive session to develop practical skills and knowledge',
      isRegistered: false
    },
    {
      id: '4',
      title: 'Startup Pitch Competition',
      type: 'Competition',
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      time: '1:00 PM - 5:00 PM',
      location: 'Innovation Hub',
      attendees: 85,
      maxAttendees: 150,
      description: 'Exciting competitive event showcasing innovative ideas',
      isRegistered: false
    },
    {
      id: '5',
      title: 'Mentorship Program Launch',
      type: 'Program',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      time: '3:00 PM - 4:30 PM',
      location: 'Online Platform',
      attendees: 65,
      maxAttendees: 100,
      description: 'Structured program designed to support your professional growth',
      isRegistered: false
    }
  ];

  return events;
};

// Utility functions
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - dateObj.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const formatTimeAgo = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - dateObj.getTime());
  const diffMinutes = Math.floor(diffTime / (1000 * 60));
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const filterBlogs = (blogs: Blog[], filters: BlogFilters): Blog[] => {
  return blogs.filter(blog => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        blog.title.toLowerCase().includes(searchLower) ||
        blog.content.toLowerCase().includes(searchLower) ||
        blog.excerpt.toLowerCase().includes(searchLower) ||
        blog.author.name.toLowerCase().includes(searchLower) ||
        blog.tags.some(tag => tag.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;
    }

    // Tags filter
    if (filters.tags.length > 0) {
      const hasMatchingTag = filters.tags.some(tag => 
        blog.tags.some(blogTag => blogTag.toLowerCase() === tag.toLowerCase())
      );
      if (!hasMatchingTag) return false;
    }

    return true;
  });
};

export const sortBlogs = (blogs: Blog[]): Blog[] => {
  return [...blogs].sort((a, b) => {
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
};
