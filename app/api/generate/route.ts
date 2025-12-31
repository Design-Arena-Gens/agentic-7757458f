import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { topic, keywords, contentType, tone, length } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    const lengthMap: Record<string, string> = {
      short: '300-500 words',
      medium: '800-1200 words',
      long: '1500-2000 words',
    };

    const prompt = `You are an expert SEO content writer. Generate high-quality, SEO-optimized content based on the following requirements:

Topic: ${topic}
${keywords ? `Target Keywords: ${keywords}` : ''}
Content Type: ${contentType}
Tone: ${tone}
Length: ${lengthMap[length] || 'medium length'}

Instructions:
1. Create engaging, well-structured content that naturally incorporates the target keywords
2. Use proper headings (H1, H2, H3) for better readability and SEO
3. Write in a ${tone} tone
4. Include a compelling introduction and conclusion
5. Make the content informative, valuable, and original
6. Optimize for search engines while maintaining readability
7. Use bullet points and short paragraphs where appropriate

Generate the content now:`;

    // Using Claude API via Anthropic
    const anthropicKey = process.env.ANTHROPIC_API_KEY;

    if (!anthropicKey) {
      // Fallback to mock content for demo
      const mockContent = generateMockContent(topic, keywords, contentType, tone, length);
      return NextResponse.json({ content: mockContent });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate content');
    }

    const data = await response.json();
    const content = data.content[0].text;

    return NextResponse.json({ content });
  } catch (error: any) {
    console.error('Error generating content:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    );
  }
}

function generateMockContent(
  topic: string,
  keywords: string,
  contentType: string,
  tone: string,
  length: string
): string {
  const keywordList = keywords ? keywords.split(',').map(k => k.trim()) : [];

  return `# ${topic}

## Introduction

In today's digital landscape, understanding ${topic.toLowerCase()} is essential for success. ${keywordList.length > 0 ? `This guide covers ${keywordList.slice(0, 2).join(' and ')} to help you achieve your goals.` : ''}

## Why ${topic} Matters

${topic} has become increasingly important in recent years. Here are the key reasons why:

- Increases efficiency and productivity
- Provides competitive advantages
- Enables better decision-making
- Drives sustainable growth

## Key Strategies for ${topic}

### 1. Understanding the Fundamentals

Before diving deep, it's crucial to grasp the core concepts. ${keywordList.length > 0 ? `Focus on ${keywordList[0]} as your foundation.` : 'Start with the basics.'}

### 2. Implementing Best Practices

Success comes from following proven methodologies:

- Research thoroughly before taking action
- Test and iterate continuously
- Monitor results and adjust accordingly
- Stay updated with industry trends

### 3. Advanced Techniques

Once you've mastered the basics, consider these advanced approaches:

${keywordList.slice(0, 3).map(kw => `- Leverage ${kw} for maximum impact`).join('\n')}
- Integrate automation where possible
- Build strong partnerships and networks

## Common Challenges and Solutions

Every journey has obstacles. Here's how to overcome them:

**Challenge 1: Getting Started**
Solution: Break down ${topic.toLowerCase()} into manageable steps and start with quick wins.

**Challenge 2: Maintaining Consistency**
Solution: Create systems and processes that support regular progress.

**Challenge 3: Measuring Success**
Solution: Define clear KPIs and track them consistently.

## Best Tools and Resources

To excel at ${topic.toLowerCase()}, consider using:

1. Industry-leading platforms and software
2. Educational resources and courses
3. Community forums and networking groups
4. Professional consultants and mentors

## Conclusion

Mastering ${topic.toLowerCase()} requires dedication, strategy, and continuous learning. ${keywordList.length > 0 ? `By focusing on ${keywordList.slice(0, 2).join(' and ')}, ` : ''}you'll be well-positioned for success. Start implementing these strategies today and watch your results improve.

Remember: consistency and patience are key to achieving long-term success with ${topic.toLowerCase()}.

---

*This content is optimized for search engines while maintaining high readability and value for readers.*`;
}
