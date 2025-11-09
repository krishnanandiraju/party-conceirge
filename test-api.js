// Quick test script for the party concierge API (uses Node 18+ native fetch)

const testData = {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    location: 'Mumbai',
    mood: 'romantic',
    theme: 'Italian',
    budget: '₹₹₹',
    age_group: '25-35',
    preference: 'live music'
};

async function testAPI() {
    try {
        console.log('Testing Party Concierge API...\n');
        console.log('Request:', JSON.stringify(testData, null, 2));

        const response = await fetch('http://localhost:3000/api/party', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });

        const result = await response.json();
        console.log('\n✅ Response received:\n');
        console.log(JSON.stringify(result, null, 2));

        if (result.ok) {
            console.log('\n🎉 SUCCESS! The flow is working with mock services.\n');
            console.log('AI Recommendations:');
            console.log(result.aiText);
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testAPI();
