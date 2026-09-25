export function GET() {
    return Response.json({
    duration: 47,
    steps: [
        {
            mode: "walk",
            duration: 5
        },
        {
            mode: "subway",
            line: "F",
            duration: 18
        },
        { 
            mode: "bus",
            line: "Q25",
            duration: 16
        },
        {
            mode: "walk",
            duration: 8
        }
    ]

});
}