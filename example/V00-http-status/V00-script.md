# V00 script: what does 404 mean?

A short example lesson. The two replies on screen come from `demo.py`; its output is in `results.txt`.

## Scene 1: Problem

**On screen:** One request, one red reply.

आपने browser में एक address खोला, और page की जगह लिखा आया 404। क्या server बंद है? नहीं। Server ने तो जवाब दिया है।

## Scene 2: One picture

**On screen:** Browser on the left, server on the right. The request goes out, the reply comes back with a status code.

Browser server को एक request भेजता है, यानी मुझे यह page चाहिए।

Server हर बार एक status code के साथ जवाब देता है। 200 मतलब page मिल गया, और 404 मतलब उस address पर page नहीं मिला।

## Scene 3: Real example

**On screen:** Terminal with the output of `demo.py`.

अब यही चीज़ एक असली server पर देखते हैं। पहले हमने वह page माँगा जो server पर मौजूद है, और जवाब आया 200।

फिर वह page माँगा जो है ही नहीं, और जवाब आया 404। दोनों बार server चल रहा था, सिर्फ़ address अलग था।

## Scene 4: Question and recap

**On screen:** The question with a countdown, then the answer and three points.

अब आपकी बारी। Browser में 404 दिखा, तो सबसे पहले क्या जाँचेंगे?

A: server की बिजली चालू है या नहीं। B: अपना internet connection। C: address सही लिखा है या नहीं।

**[5-second pause]**

सही जवाब है C। जवाब आ चुका है, इसलिए server और internet दोनों काम कर रहे हैं।

तीन बातें याद रखिए। पहली, status code server का जवाब है। दूसरी, 200 मतलब मिल गया। तीसरी, 404 मतलब address जाँचिए।

अगले video में हम देखेंगे कि 500 वाला error कहाँ से आता है।
