import { NatsConnection, StringCodec, connect } from "nats";


let nc: NatsConnection
let sc = StringCodec();

export async function initNats() {
    if (!nc) {
        nc = await connect({ servers: "nats://localhost:4222" })
        console.log('Connected to nats');


    }
    return nc
}

export async function publish(topic: string, message: object) {
    nc.publish(topic, sc.encode(JSON.stringify(message)));
    console.log(`Event published ${topic}`, message);
}

export async function subscribe(
    topic: string,
    handler: (data: any) => Promise<void> | void
) {
    if (!nc) console.log('Nats not initialized');

    const sub = nc.subscribe(topic);

    (
        async () => {
            for await (let msg of sub) {
                try {
                    const data = JSON.parse(sc.decode(msg.data));
                    await handler(data);
                } catch (error) {
                    console.error(`Error handling ${topic}:`, error);
                }
            }
        }
    )()
}
